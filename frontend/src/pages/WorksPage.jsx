import { useEffect, useState } from 'react';
import { Building2, Upload, Info } from 'lucide-react';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';

const formatINR = (v) => {
  if (v === null || v === undefined) return 'Data unavailable';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v);
};

export default function WorksPage() {
  const { selectedPanchayatId, refreshTick, triggerRefresh, addToast } = useCivic();
  const [works, setWorks] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    api.getWorks(selectedPanchayatId, statusFilter !== 'All' ? { status: statusFilter } : {}).then(setWorks);
  }, [selectedPanchayatId, statusFilter, refreshTick]);

  const handleCsvUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const res = await api.importWorksCsv(selectedPanchayatId, file);
      addToast(`Imported ${res.imported} work records from official CSV`, 'success');
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const statusColor = (s) => {
    if (s === 'Completed') return 'bg-emerald-100 text-emerald-800';
    if (s === 'In Progress') return 'bg-civic-100 text-civic-800';
    if (s === 'Approved') return 'bg-indigo-100 text-indigo-800';
    if (s === 'Tender') return 'bg-amber-100 text-amber-800';
    return 'bg-slate-100 text-slate-700';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-civic-600" /> Government Works Module
            </h1>
            <HonestyBadge type="synthetic" text="SYNTHETIC TEMPLATES + CSV IMPORTER" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Tracks GPDP, Finance Commission, Jal Jeevan Mission, and Tender records with explicit work status.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
          >
            {['All', 'Tender', 'Approved', 'In Progress', 'Completed', 'Unknown'].map((s) => (
              <option key={s} value={s}>{s === 'All' ? 'All Work Statuses' : s}</option>
            ))}
          </select>
          <label className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Import eGramSwaraj CSV
            <input type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} />
          </label>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-civic-50 border border-civic-200 text-xs text-civic-950 flex items-start gap-2">
        <Info className="w-4 h-4 text-civic-700 shrink-0 mt-0.5" />
        <span>
          <strong>Data Integrity Rule:</strong> Tender ≠ Completed Work. Statuses explicitly distinguish <em>Tender</em>, <em>Approved</em>, <em>In Progress</em>, <em>Completed</em>, and <em>Unknown</em>. Records awaiting live CSV export sync are clearly marked as reference templates.
        </span>
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50 text-slate-600 font-bold uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Work ID</th>
              <th className="px-4 py-3 text-left">Work Name</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Location</th>
              <th className="px-4 py-3 text-left">FY</th>
              <th className="px-4 py-3 text-left">Estimated / Tender Value</th>
              <th className="px-4 py-3 text-left">Funding Source</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Source / Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {works.map((w) => (
              <tr key={w.work_id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-bold text-civic-700 whitespace-nowrap">{w.work_id}</td>
                <td className="px-4 py-3 font-semibold text-slate-900 max-w-xs">{w.work_name}</td>
                <td className="px-4 py-3 whitespace-nowrap">{w.category}</td>
                <td className="px-4 py-3 max-w-[180px] text-slate-600">{w.location}</td>
                <td className="px-4 py-3 whitespace-nowrap">{w.financial_year}</td>
                <td className="px-4 py-3 whitespace-nowrap font-bold">{formatINR(w.estimated_value_inr)}</td>
                <td className="px-4 py-3 max-w-[160px] text-slate-600">{w.funding_source}</td>
                <td className="px-4 py-3 whitespace-nowrap">
                  <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${statusColor(w.status)}`}>
                    {w.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-[11px] text-slate-600">
                  <div>{w.source_name}</div>
                  <div className="text-[10px] font-semibold text-emerald-700">{w.verification_status}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

