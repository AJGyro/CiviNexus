import { useEffect, useState } from 'react';
import { FileSpreadsheet, Download, Printer } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';

export default function ReportPage() {
  const { selectedPanchayatId, refreshTick, addToast } = useCivic();
  const [report, setReport] = useState(null);

  useEffect(() => {
    api.getVillageReport(selectedPanchayatId).then(setReport);
  }, [selectedPanchayatId, refreshTick]);

  const downloadPdf = () => {
    if (!report) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text(`CIVICNEXUS — Village Priority Report (${report.panchayat_profile.name})`, 14, 18);
    doc.setFontSize(9);
    doc.text(`Generated: ${report.generated_date} | Block: ${report.panchayat_profile.block} | District: ${report.panchayat_profile.district}`, 14, 25);
    doc.text('Honesty Notice: Official baseline (LGD/Census/IMD) + CIVICNEXUS AI Analysis + Synthetic Citizen Complaints.', 14, 31);

    doc.setFontSize(11);
    doc.text('Summary Metrics', 14, 42);
    doc.setFontSize(9);
    doc.text(
      `Total Issues: ${report.summary.total_issues} | Open: ${report.summary.open_issues} | Resolved: ${report.summary.resolved_issues} (${report.summary.resolution_rate_pct}%) | Works: ${report.summary.total_works}`,
      14, 49
    );

    doc.setFontSize(11);
    doc.text('Top Problem Categories (Synthetic)', 14, 61);
    doc.setFontSize(9);
    report.problem_categories.slice(0, 6).forEach((c, idx) => {
      doc.text(`${idx + 1}. ${c.category}: ${c.count} reports (${c.percentage}%)`, 18, 68 + idx * 6);
    });

    doc.setFontSize(11);
    doc.text('Recommendations', 14, 114);
    doc.setFontSize(9);
    report.recommendations.forEach((rec, idx) => {
      doc.text(`${idx + 1}. ${rec}`, 18, 121 + idx * 7, { maxWidth: 175 });
    });

    doc.setFontSize(11);
    doc.text('Data Limitations', 14, 160);
    doc.setFontSize(9);
    report.data_limitations.forEach((lim, idx) => {
      doc.text(`- ${lim}`, 18, 167 + idx * 6, { maxWidth: 175 });
    });

    doc.save(`CIVICNEXUS_Village_Priority_Report_${report.panchayat_profile.name}.pdf`);
    addToast('Downloaded Village Priority Report PDF', 'success');
  };

  if (!report) return <div className="card p-8 text-sm text-slate-500">Generating Village Priority Report...</div>;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-civic-600" />
            Village Priority Report — {report.panchayat_profile.name}
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">
            12-section decision intelligence report distinguishing Official Data, CIVICNEXUS Analysis, and Synthetic Prototype Data.
          </p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="btn-secondary text-xs inline-flex items-center gap-1.5">
            <Printer className="w-4 h-4" /> Print
          </button>
          <button onClick={downloadPdf} className="btn-primary text-xs inline-flex items-center gap-1.5">
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </div>

      {/* Data Distinction Key */}
      <div className="card p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200">
          <HonestyBadge type="official" />
          <div className="mt-1 text-slate-700">{report.honesty_labels.official}</div>
        </div>
        <div className="p-3 rounded-lg bg-civic-50 border border-civic-200">
          <HonestyBadge type="ai" />
          <div className="mt-1 text-slate-700">{report.honesty_labels.analysis}</div>
        </div>
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
          <HonestyBadge type="synthetic" />
          <div className="mt-1 text-slate-700">{report.honesty_labels.synthetic}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5 space-y-2">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-900">1. Panchayat Profile</h2>
            <HonestyBadge type="official" />
          </div>
          <div className="text-xs text-slate-700 space-y-1">
            <div>Name: <strong>{report.panchayat_profile.name}</strong> (LGD: {report.panchayat_profile.lgd_code})</div>
            <div>Block / District: <strong>{report.panchayat_profile.block} / {report.panchayat_profile.district}</strong></div>
            <div>Census 2011 Population: <strong>{report.panchayat_profile.population_2011 || 'Data unavailable'}</strong></div>
          </div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-900">2. Problem Categories & Resolution</h2>
            <HonestyBadge type="synthetic" />
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {report.problem_categories.slice(0, 6).map((c) => (
              <div key={c.category} className="flex justify-between p-2 rounded bg-slate-50 border border-slate-200">
                <span>{c.category}</span>
                <strong>{c.percentage}%</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-900">3. Top Priority Issues & Recurring Hotspots</h2>
            <HonestyBadge type="ai" />
          </div>
          <div className="space-y-1.5 text-xs">
            {report.priority_issues.slice(0, 5).map((p) => (
              <div key={p.issue_id} className="flex justify-between p-2 rounded bg-slate-50 border border-slate-200">
                <span className="truncate pr-2"><strong>{p.issue_id}</strong> ({p.ward_label}) — {p.description}</span>
                <span className="font-bold text-civic-700 shrink-0">{p.priority_score}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 space-y-2">
          <div className="flex justify-between items-center">
            <h2 className="text-sm font-bold text-slate-900">4. Development Insights & Recommendations</h2>
            <HonestyBadge type="ai" />
          </div>
          <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
            {report.recommendations.map((r, i) => <li key={i}>{r}</li>)}
          </ul>
        </div>
      </div>

      <div className="card p-5 space-y-2 bg-slate-50">
        <h2 className="text-sm font-bold text-slate-900">Data Limitations</h2>
        <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
          {report.data_limitations.map((l, i) => <li key={i}>{l}</li>)}
        </ul>
      </div>
    </div>
  );
}

