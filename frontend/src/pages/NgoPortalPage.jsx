import { useEffect, useState } from 'react';
import { Handshake, CheckCircle2, Info } from 'lucide-react';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';

const formatINR = (v) =>
  v ? new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(v) : 'Cost TBD';

export default function NgoPortalPage() {
  const { selectedPanchayatId, refreshTick, triggerRefresh, addToast } = useCivic();
  const [initiatives, setInitiatives] = useState([]);
  const [orgName, setOrgName] = useState('Education Support Foundation');

  useEffect(() => {
    api.getInitiatives(selectedPanchayatId).then(setInitiatives);
  }, [selectedPanchayatId, refreshTick]);

  const handleInterest = async (initId, offerType) => {
    try {
      await api.expressInitiativeInterest({
        initiative_id: initId,
        organisation_name: orgName,
        offer_type: offerType,
        notes: 'Logged via NGO/CSR Partner Portal (Prototype)',
      });
      addToast(`${offerType} logged for ${initId} (pending Panchayat review)`, 'success');
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Handshake className="w-5 h-5 text-gov-600" /> NGO / CSR Partner Portal
            </h1>
            <HonestyBadge type="synthetic" text="PROTOTYPE PARTNERSHIPS" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Approved village initiatives seeking supplementary support: Education, Livelihood, Community Infrastructure, Sanitation.
          </p>
        </div>

        <select value={orgName} onChange={(e) => setOrgName(e.target.value)} className="px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white">
          <option>Education Support Foundation</option>
          <option>Chennai Corridor CSR Rural Initiative</option>
          <option>Kancheepuram Women & Widow Welfare Trust</option>
          <option>Village Youth & Community Volunteers</option>
        </select>
      </div>

      <div className="p-3.5 rounded-xl bg-gov-50 border border-gov-200 text-xs text-gov-900 flex items-center gap-2">
        <Info className="w-4 h-4 text-gov-700 shrink-0" />
        <span>No real financial transactions occur in this prototype. All support offers remain subject to Panchayat review and approval.</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {initiatives.map((item) => (
          <div key={item.id} className="card p-5 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-500">{item.id} • {item.sector} • {item.ward_label}</span>
              <span className="px-2 py-0.5 rounded-full bg-civic-100 text-civic-800 font-bold">{item.funding_status}</span>
            </div>
            <h2 className="text-base font-bold text-slate-900">{item.title}</h2>
            <p className="text-xs text-slate-600">{item.description}</p>
            <div className="text-xs text-slate-700 flex justify-between bg-slate-50 p-2.5 rounded-lg border border-slate-200">
              <span>Estimated Support: <strong>{formatINR(item.estimated_budget_inr)}</strong></span>
              <span>Partner: <strong>{item.support_partner || 'Open'}</strong></span>
            </div>

            {item.offers?.length > 0 && (
              <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {item.offers[item.offers.length - 1].organisation_name}: {item.offers[item.offers.length - 1].status}
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <button onClick={() => handleInterest(item.id, 'Express Interest')} className="btn-secondary text-xs py-1.5 px-3">
                Express Interest
              </button>
              <button onClick={() => handleInterest(item.id, 'Offer Support')} className="btn-success text-xs py-1.5 px-3">
                Offer Support
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

