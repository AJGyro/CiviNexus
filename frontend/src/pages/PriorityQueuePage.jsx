import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ListOrdered, ArrowRight, Info } from 'lucide-react';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';

export default function PriorityQueuePage() {
  const { selectedPanchayatId, refreshTick } = useCivic();
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.getPriorityQueue(selectedPanchayatId).then((res) => {
      setData(res);
      setSelected(res.items?.[0] || null);
    });
  }, [selectedPanchayatId, refreshTick]);

  const bandCls = (b) => {
    if (b === 'CRITICAL') return 'bg-red-100 text-red-800';
    if (b === 'HIGH') return 'bg-orange-100 text-orange-800';
    if (b === 'MEDIUM') return 'bg-amber-100 text-amber-800';
    return 'bg-emerald-100 text-emerald-800';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <ListOrdered className="w-5 h-5 text-civic-600" /> AI Priority Queue
            </h1>
            <HonestyBadge type="ai" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Explainable weighted urgency ranking (0–30 LOW, 31–60 MEDIUM, 61–80 HIGH, 81–100 CRITICAL).
          </p>
        </div>
      </div>

      <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
        <Info className="w-4 h-4 text-amber-700 shrink-0" />
        <span>{data?.disclaimer || 'This is a CIVICNEXUS prototype scoring model and is not an official government priority classification.'}</span>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 card overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-xs">
            <thead className="bg-slate-50 text-slate-600 font-bold uppercase">
              <tr>
                <th className="px-3 py-3 text-left">Rank</th>
                <th className="px-3 py-3 text-left">Issue</th>
                <th className="px-3 py-3 text-left">Ward</th>
                <th className="px-3 py-3 text-left">Days Pending</th>
                <th className="px-3 py-3 text-left">Score</th>
                <th className="px-3 py-3 text-left">Band</th>
                <th className="px-3 py-3 text-right">Route</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {(data?.items || []).slice(0, 35).map((item, idx) => (
                <tr
                  key={item.issue_id}
                  onClick={() => setSelected(item)}
                  className={`cursor-pointer ${selected?.issue_id === item.issue_id ? 'bg-civic-50/70' : 'hover:bg-slate-50'}`}
                >
                  <td className="px-3 py-3 font-extrabold">#{idx + 1}</td>
                  <td className="px-3 py-3 max-w-xs">
                    <div className="font-semibold text-slate-900 truncate">{item.description}</div>
                    <div className="text-[11px] text-slate-500">{item.issue_id} • {item.category}</div>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">{item.ward_label}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{item.days_pending}d</td>
                  <td className="px-3 py-3 font-extrabold text-slate-900">{item.priority_score} / 100</td>
                  <td className="px-3 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${bandCls(item.priority_band)}`}>
                      {item.priority_band}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right">
                    <Link
                      to={`/resolver?issue=${item.issue_id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-civic-700 font-semibold inline-flex items-center gap-1"
                    >
                      Match <ArrowRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Explainability Panel */}
        <div className="xl:col-span-4 space-y-4">
          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Explainable Priority Breakdown</h2>
              <HonestyBadge type="ai" />
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-mono text-slate-700 leading-relaxed">
              {data?.formula}
            </div>

            {selected && (
              <div className="space-y-3 pt-2 border-t border-slate-200">
                <div>
                  <div className="text-xs font-bold text-civic-700">{selected.issue_id} • {selected.ward_label}</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{selected.description}</div>
                  <div className="text-xl font-extrabold text-slate-900 mt-1">
                    Priority Score: {selected.priority_score} / 100
                  </div>
                </div>

                <div className="space-y-2">
                  {Object.entries(selected.priority_explanation || {}).map(([factor, pct]) => (
                    <div key={factor} className="text-xs">
                      <div className="flex justify-between mb-0.5">
                        <span className="font-medium text-slate-700">{factor}</span>
                        <span className="font-bold text-slate-900">{pct}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-civic-600" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

