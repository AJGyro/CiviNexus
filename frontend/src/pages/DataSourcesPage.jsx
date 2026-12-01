import { useEffect, useState } from 'react';
import { Database, ExternalLink } from 'lucide-react';
import { api } from '../services/api';
import { HonestyBadge } from '../components/HonestyBadge';

export default function DataSourcesPage() {
  const [sources, setSources] = useState([]);

  useEffect(() => {
    api.getDataSources().then(setSources);
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <Database className="w-5 h-5 text-civic-600" /> Data Sources & Transparency Registry
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Full provenance tracking across official public government datasets and synthetic prototype grievance records.
        </p>
      </div>

      <div className="space-y-3">
        {sources.map((s) => (
          <div key={s.id} className="card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">{s.source_name}</h2>
                <HonestyBadge type={s.source_type.includes('Synthetic') ? 'synthetic' : 'official'} text={s.source_type} />
                <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-semibold">
                  Status: {s.verification_status}
                </span>
              </div>
              <div className="text-xs text-slate-700">
                <strong>Data Categories:</strong> {s.data_categories}
              </div>
              <div className="text-xs text-slate-500">{s.notes}</div>
            </div>

            <div className="text-xs shrink-0 space-y-1 lg:text-right">
              <div className="text-slate-500">Collected: <strong>{s.collection_date}</strong></div>
              {s.reference_url.startsWith('http') ? (
                <a
                  href={s.reference_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-civic-700 hover:underline"
                >
                  {s.reference_url} <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <div className="font-mono text-[11px] text-slate-500">{s.reference_url}</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

