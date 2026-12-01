import { BarChart2, Brain } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';

export default function DevInsightsPage() {
  const { dashboard } = useCivic();
  if (!dashboard) return null;

  const dev = dashboard.development_activity || [];
  const cats = dashboard.category_distribution || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <BarChart2 className="w-5 h-5 text-civic-600" /> Development Intelligence
        </h1>
        <HonestyBadge type="ai" text="CIVICNEXUS ANALYSIS" />
      </div>
      <p className="text-xs text-slate-600">
        Cross-references public Panchayat development activity against recurring citizen grievances to spot priority gaps.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Development Activity Share (%)</h2>
            <HonestyBadge type="ai" text="CIVICNEXUS ANALYSIS" />
          </div>
          <div className="space-y-2.5">
            {dev.map((d) => (
              <div key={d.category} className="text-xs">
                <div className="flex justify-between font-semibold mb-1">
                  <span>{d.category}</span>
                  <span>{d.percentage}% ({d.count} works)</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gov-600" style={{ width: `${d.percentage}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Citizen Problem Volume by Sector</h2>
            <HonestyBadge type="synthetic" />
          </div>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cats.slice(0, 7)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#006fc7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card p-5 border-l-4 border-l-civic-600 space-y-2">
        <div className="flex items-center gap-2">
          <Brain className="w-4 h-4 text-civic-700" />
          <span className="text-xs font-extrabold uppercase text-civic-800">AI INSIGHT — CIVICNEXUS ANALYSIS</span>
        </div>
        <p className="text-sm font-semibold text-slate-900">
          Infrastructure-related works represent a significant proportion of recorded activity. Review whether recurring citizen-reported problems (especially Drainage & Water) overlap with current development priorities.
        </p>
      </div>
    </div>
  );
}

