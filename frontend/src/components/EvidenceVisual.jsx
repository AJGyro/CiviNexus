import { Camera } from 'lucide-react';

export default function EvidenceVisual({ type = 'before', label, timestamp = '2026-11-28 14:20' }) {
  const isBefore = type === 'before';
  return (
    <div className={`rounded-xl border overflow-hidden ${isBefore ? 'border-amber-200 bg-amber-50/40' : 'border-emerald-200 bg-emerald-50/40'}`}>
      <div className={`px-3 py-1.5 text-[11px] font-bold uppercase flex items-center justify-between ${isBefore ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'}`}>
        <span>{isBefore ? 'BEFORE PHOTO (SIMULATED)' : 'AFTER PHOTO (SIMULATED)'}</span>
        <span className="flex items-center gap-1 font-medium">
          <Camera className="w-3 h-3" /> EXIF GPS
        </span>
      </div>
      <div className="p-3">
        <svg viewBox="0 0 280 112" className="w-full h-28 rounded-lg border border-slate-200 bg-white">
          <rect width="280" height="52" fill={isBefore ? '#f1f5f9' : '#e0f2fe'} />
          <rect y="52" width="280" height="60" fill="#e2e8f0" />
          <rect x="0" y="68" width="280" height="30" fill={isBefore ? '#94a3b8' : '#cbd5e1'} />
          <rect x="0" y="72" width="280" height="22" fill={isBefore ? '#78350f' : '#38bdf8'} opacity={isBefore ? '0.65' : '0.35'} />
          {isBefore ? (
            <>
              <circle cx="95" cy="83" r="9" fill="#57534e" />
              <circle cx="122" cy="81" r="10" fill="#44403c" />
              <circle cx="148" cy="84" r="8" fill="#78716c" />
              <rect x="195" y="20" width="60" height="18" rx="4" fill="#fee2e2" stroke="#dc2626" />
              <text x="225" y="32" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#b91c1c">BLOCKED</text>
            </>
          ) : (
            <>
              <path d="M25 83 Q80 77 135 83 T250 83" stroke="#0284c7" strokeWidth="2.5" fill="none" strokeDasharray="6 4" />
              <rect x="192" y="20" width="66" height="18" rx="4" fill="#dcfce7" stroke="#16a34a" />
              <text x="225" y="32" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#15803d">CLEARED</text>
            </>
          )}
          <rect x="6" y="96" width="150" height="13" rx="2" fill="#0f172a" opacity="0.72" />
          <text x="11" y="105" fontSize="7" fill="#f8fafc" fontFamily="monospace">
            {timestamp} | Ward 3 GPS
          </text>
        </svg>
        <div className="mt-1.5 text-xs font-semibold text-slate-800 truncate">
          {label || (isBefore ? 'Pre-work condition' : 'Post-work completion')}
        </div>
      </div>
    </div>
  );
}

