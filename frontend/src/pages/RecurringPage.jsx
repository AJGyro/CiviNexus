import { useEffect, useState } from 'react';
import { Repeat, MapPin, Calendar, Wrench } from 'lucide-react';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';

export default function RecurringPage() {
  const { selectedPanchayatId, refreshTick } = useCivic();
  const [data, setData] = useState({ clusters: [], method: '' });

  useEffect(() => {
    api.getRecurringProblems(selectedPanchayatId).then(setData);
  }, [selectedPanchayatId, refreshTick]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Repeat className="w-5 h-5 text-civic-600" /> Recurring Problem Detection
            </h1>
            <HonestyBadge type="ai" />
          </div>
          <p className="text-xs text-slate-600 mt-1">{data.method}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {data.clusters.map((cl) => (
          <div key={cl.cluster_id} className="card p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">{cl.cluster_id}</span>
                  <span className="text-xs font-bold text-civic-700">{cl.ward_label}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${cl.recurrence_level === 'HIGH' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'}`}>
                    Recurrence: {cl.recurrence_level}
                  </span>
                </div>
                <h2 className="text-base font-bold text-slate-900 mt-1.5">{cl.title}</h2>
              </div>
              <div className="text-right">
                <div className="text-2xl font-extrabold text-slate-900">{cl.report_count}</div>
                <div className="text-[11px] text-slate-500">reports</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-civic-600" />
                <span>Radius: {cl.radius_meters}m • Avg Score: <strong>{cl.avg_priority_score}</strong></span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>{cl.first_reported} → {cl.last_reported}</span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-civic-50/70 border border-civic-200 text-xs flex items-start gap-2">
              <Wrench className="w-4 h-4 text-civic-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-civic-900">Recommended: </span>
                <span className="text-slate-700">{cl.recommended_action}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

