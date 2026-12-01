import { useEffect, useState } from 'react';
import { Globe, Shield } from 'lucide-react';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';

const formatINR = (v) =>
  v ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v) : 'Data unavailable';

export default function PublicTransparencyPage() {
  const { selectedPanchayatId, dashboard, refreshTick } = useCivic();
  const [publicIssues, setPublicIssues] = useState([]);

  useEffect(() => {
    api.getIssues(selectedPanchayatId, { public_view: true }).then((res) => setPublicIssues(res.slice(0, 15)));
  }, [selectedPanchayatId, refreshTick]);

  if (!dashboard) return null;
  const { kpis, development_activity, ai_insights } = dashboard;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Globe className="w-5 h-5 text-civic-600" /> Public Transparency Dashboard (Read-Only)
            </h1>
            <HonestyBadge type="official" text="PRIVACY PROTECTED" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Open village metrics without phone numbers, private addresses, or sensitive citizen welfare details.
          </p>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2">
        <Shield className="w-4 h-4 text-emerald-700 shrink-0" />
        <span>Privacy Guard Active: Anonymised issue IDs and masked descriptions are enforced for sensitive welfare/education records.</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="kpi-card"><div className="text-[11px] font-bold text-slate-500">OPEN ISSUES (SYNTHETIC)</div><div className="text-2xl font-extrabold mt-1">{kpis.open_issues}</div></div>
        <div className="kpi-card"><div className="text-[11px] font-bold text-slate-500">RESOLVED (SYNTHETIC)</div><div className="text-2xl font-extrabold text-emerald-700 mt-1">{kpis.resolved_issues}</div></div>
        <div className="kpi-card"><div className="text-[11px] font-bold text-slate-500">AVG RESOLUTION (SYNTHETIC)</div><div className="text-2xl font-extrabold mt-1">{kpis.avg_resolution_days_synthetic || 'N/A'} days</div></div>
        <div className="kpi-card"><div className="text-[11px] font-bold text-slate-500">GOVERNMENT WORKS</div><div className="text-2xl font-extrabold mt-1">{kpis.government_works}</div></div>
        <div className="kpi-card"><div className="text-[11px] font-bold text-slate-500">WORK VALUE (REF)</div><div className="text-xl font-extrabold mt-1">{formatINR(kpis.total_work_value_inr)}</div></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="card p-5 space-y-2.5">
          <h2 className="text-sm font-bold text-slate-900">Development Categories</h2>
          {development_activity.map((d) => (
            <div key={d.category} className="flex justify-between text-xs p-2 rounded bg-slate-50 border border-slate-200">
              <span>{d.category}</span>
              <strong>{d.percentage}%</strong>
            </div>
          ))}
        </div>

        <div className="card p-5 space-y-2.5">
          <h2 className="text-sm font-bold text-slate-900">AI Governance Insights</h2>
          {ai_insights.map((a, idx) => (
            <div key={idx} className="p-3 rounded-lg bg-civic-50/70 border border-civic-200 text-xs">
              <div className="font-bold text-slate-900">{a.title}</div>
              <div className="text-slate-700 mt-0.5">{a.text}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Anonymised Public Grievance Feed</h2>
        <div className="divide-y divide-slate-100 text-xs">
          {publicIssues.map((p) => (
            <div key={p.issue_id} className="py-2.5 flex justify-between gap-3">
              <div>
                <span className="font-bold text-civic-700">{p.issue_id}</span> ({p.ward_label} • {p.category}): {p.description}
              </div>
              <span className="font-semibold shrink-0">{p.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

