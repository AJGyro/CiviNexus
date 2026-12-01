import { useState } from 'react';
import { X, Server } from 'lucide-react';
import { getApiBaseUrl, setApiBaseUrl } from '../services/api';
import { useCivic } from '../context/CivicContext';

export default function MobileServerModal({ open, onClose }) {
  const { triggerRefresh, addToast } = useCivic();
  const [url, setUrl] = useState(() => getApiBaseUrl() || 'http://10.0.2.2:8000');

  if (!open) return null;

  const saveUrl = (val) => {
    setApiBaseUrl(val);
    addToast(val ? `Backend set to ${val}` : 'Reset to default Vite proxy (/api)', 'success');
    triggerRefresh();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
      <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Server className="w-4 h-4 text-civic-600" /> Mobile Backend Server URL
          </h2>
          <button onClick={onClose} className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          On Android Emulator use <code className="bg-slate-100 px-1 rounded">http://10.0.2.2:8000</code>. On a physical phone over Wi-Fi, enter your laptop&apos;s LAN IP (e.g. <code className="bg-slate-100 px-1 rounded">http://192.168.1.10:8000</code>).
        </p>

        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="http://10.0.2.2:8000"
          className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono"
        />

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setUrl('http://10.0.2.2:8000')} className="btn-secondary text-[11px] py-1 px-2.5">
            Android Emulator
          </button>
          <button type="button" onClick={() => saveUrl('')} className="btn-secondary text-[11px] py-1 px-2.5">
            Web Default
          </button>
          <button type="button" onClick={() => saveUrl(url)} className="btn-primary text-xs py-1.5 px-3 ml-auto">
            Save &amp; Reconnect
          </button>
        </div>
      </div>
    </div>
  );
}
