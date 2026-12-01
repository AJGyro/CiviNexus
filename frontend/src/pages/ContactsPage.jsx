import { useEffect, useState } from 'react';
import { Phone, AlertOctagon, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';

export default function ContactsPage() {
  const [contacts, setContacts] = useState([]);

  useEffect(() => {
    api.getEmergencyContacts().then(setContacts);
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <Phone className="w-5 h-5 text-civic-600" /> Emergency & Official Contact Hub
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Includes only verified national/state emergency numbers and official district portal directories.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-900 flex items-start gap-2.5">
        <AlertOctagon className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        <span>
          <strong>Emergency Bypass Protocol:</strong> Emergency cases bypass normal AI resolver matching and NGO queues to immediately connect citizens with statutory emergency services (108, 112/100, 101, 181/1098).
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {contacts.map((c) => (
          <div key={c.id} className="card p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold uppercase text-civic-700">{c.category}</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Info
              </span>
            </div>
            <div className="text-sm font-bold text-slate-900">{c.name}</div>
            <div className="text-sm font-mono font-extrabold text-civic-800">{c.number}</div>
            <div className="text-xs text-slate-600">{c.scope}</div>
            {c.notes && <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-100">{c.notes}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}

