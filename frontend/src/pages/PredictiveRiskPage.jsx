import { useEffect, useState } from 'react';
import { TrendingUp, CloudRain, Info } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';

export default function PredictiveRiskPage() {
  const { selectedPanchayatId, refreshTick } = useCivic();
  const [data, setData] = useState(null);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    api.getPredictions(selectedPanchayatId).then((res) => {
      setData(res);
      setSelected(res.predictions?.[0] || null);
    });
  }, [selectedPanchayatId, refreshTick]);

  const chartData = selected
    ? [
        ...selected.historical_series.map((h) => ({ month: h.month, Historical: h.actual, Estimated: null, Rainfall: h.rainfall_mm })),
        ...selected.forecast_series.map((f) => ({ month: f.month, Historical: null, Estimated: f.estimated, Rainfall: null })),
      ]
    : [];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-civic-600" /> Predictive Village Risk Engine
            </h1>
            <HonestyBadge type="ai" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Combines scikit-learn seasonal trend analysis with official IMD 1991–2020 rainfall normals.
          </p>
        </div>
        <span className="px-3 py-1 rounded-lg bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800">
          Estimated risk only — not a guaranteed prediction
        </span>
      </div>

      {/* Risk Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {(data?.predictions || []).map((p) => (
          <button
            key={p.prediction_id}
            onClick={() => setSelected(p)}
            className={`text-left card p-4 transition-all cursor-pointer ${
              selected?.prediction_id === p.prediction_id ? 'border-civic-600 ring-1 ring-civic-500 bg-civic-50/40' : 'hover:shadow-sm'
            }`}
          >
            <div className="flex justify-between items-center text-xs">
              <span className="font-bold text-slate-500">{p.ward_label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                p.estimated_risk === 'HIGH' ? 'bg-red-100 text-red-800' : p.estimated_risk === 'MEDIUM' ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
              }`}>
                {p.estimated_risk}
              </span>
            </div>
            <div className="text-sm font-bold text-slate-900 mt-1.5">{p.category}</div>
            <div className="text-2xl font-extrabold text-civic-700 mt-2">{p.confidence_pct}%</div>
            <div className="text-[11px] text-slate-500">{p.expected_period} • Confidence</div>
          </button>
        ))}
      </div>

      {selected && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Historical Issues → Estimated Trend ({selected.ward_label} • {selected.category})
              </h2>
              <HonestyBadge type="ai" />
            </div>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: '11px' }} />
                  <Line type="monotone" dataKey="Historical" stroke="#006fc7" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="Estimated" stroke="#dc2626" strokeWidth={2.5} strokeDasharray="5 4" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase text-civic-800">PREDICTIVE INSIGHT</span>
                <HonestyBadge type="official" text="IMD WEATHER INPUT" />
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Estimated Risk</div>
                  <div className="text-base font-extrabold text-red-700">{selected.estimated_risk}</div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Expected Period</div>
                  <div className="text-base font-extrabold text-slate-900">{selected.expected_period}</div>
                </div>
              </div>
              <div className="text-xs text-slate-700">
                <strong>Confidence:</strong> {selected.confidence_pct}%
              </div>
              <div className="text-xs text-slate-700">
                <strong>Reason:</strong> {selected.reason}
              </div>
              <div className="p-3 rounded-lg bg-civic-50 border border-civic-200 text-xs flex items-start gap-2">
                <CloudRain className="w-4 h-4 text-civic-700 shrink-0 mt-0.5" />
                <span>{selected.weather_factor} ({data?.weather_baseline?.station_name})</span>
              </div>
              <div className="text-[11px] text-slate-500 flex items-start gap-1.5">
                <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                {selected.disclaimer}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

