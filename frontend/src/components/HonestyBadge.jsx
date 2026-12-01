import { Info } from 'lucide-react';
import { useCivic } from '../context/CivicContext';

export function HonestyBadge({ type = 'synthetic', text }) {
  if (type === 'official') {
    return <span className="badge-official">{text || 'OFFICIAL DATA'}</span>;
  }
  if (type === 'ai') {
    return <span className="badge-ai">{text || 'CIVICNEXUS AI ANALYSIS'}</span>;
  }
  return <span className="badge-synthetic">{text || 'PROTOTYPE / SYNTHETIC DATA'}</span>;
}

export function HonestyBanner() {
  const { t } = useCivic();
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
      <div className="flex items-start sm:items-center gap-2 text-slate-700">
        <Info className="w-4 h-4 text-civic-600 shrink-0 mt-0.5 sm:mt-0" />
        <span>{t.honestyNotice}</span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
        <HonestyBadge type="official" text={t.badges.official} />
        <HonestyBadge type="ai" text={t.badges.ai} />
        <HonestyBadge type="synthetic" text={t.badges.synthetic} />
      </div>
    </div>
  );
}

