import { useEffect, useState } from 'react';
import { Award, PlusCircle, CheckCircle2, Info } from 'lucide-react';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';

export default function BountyBoardPage() {
  const { selectedPanchayatId, refreshTick, triggerRefresh, addToast } = useCivic();
  const [bounties, setBounties] = useState([]);
  const [title, setTitle] = useState('');
  const [ward, setWard] = useState('Ward 3');
  const [budget, setBudget] = useState('30000');

  useEffect(() => {
    api.getBounties(selectedPanchayatId).then(setBounties);
  }, [selectedPanchayatId, refreshTick]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.createBounty({
        panchayat_id: selectedPanchayatId,
        title,
        sector: 'Community Work',
        ward_label: ward,
        estimated_support_inr: Number(budget) || null,
      });
      setTitle('');
      addToast('Optional community bounty added (Funding Required)', 'success');
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleApply = async (id) => {
    try {
      await api.applyBounty({ bounty_id: id, applicant_name: 'Village Volunteer (Demo)', skill_note: 'Available for weekend drive' });
      addToast(`Application submitted for ${id}`, 'success');
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleVerify = async (id) => {
    try {
      await api.verifyBounty(id);
      addToast(`${id} verified & reward credits recorded in ledger`, 'success');
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Award className="w-5 h-5 text-gov-600" /> Community Initiatives / Bounty Board
          </h1>
          <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-gov-100 text-gov-800 border border-gov-200">
            OPTIONAL SEPARATE MODULE
          </span>
          <HonestyBadge type="synthetic" />
        </div>
        <p className="text-xs text-slate-600 mt-1">
          Kept completely separate from statutory grievance resolution. Does NOT assume Panchayat funding is automatically available.
        </p>
      </div>

      <div className="p-3.5 rounded-xl bg-slate-100 border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
        <Info className="w-4 h-4 text-civic-600 shrink-0" />
        <span>Lifecycle: Planned → Funding Required / Partner Required → Approval Pending → Funded → Active → Completed → Verified.</span>
      </div>

      <form onSubmit={handleCreate} className="card p-4 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs items-end">
        <div className="sm:col-span-2">
          <label className="block font-semibold text-slate-700 mb-1">Propose Village Work Need</label>
          <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Repair community pathway" className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Ward</label>
          <select value={ward} onChange={(e) => setWard(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
            {[1,2,3,4,5,6,7,8,9].map((n) => <option key={n} value={`Ward ${n}`}>Ward {n}</option>)}
          </select>
        </div>
        <div>
          <label className="block font-semibold text-slate-700 mb-1">Estimated Support (INR ₹)</label>
          <input type="number" value={budget} onChange={(e) => setBudget(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
        </div>
        <button type="submit" className="btn-success text-xs py-2 inline-flex items-center justify-center gap-1">
          <PlusCircle className="w-3.5 h-3.5" /> Add Need
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {bounties.map((b) => (
          <div key={b.id} className="card p-5 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-bold text-slate-500">{b.id} • {b.ward_label}</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold">{b.status}</span>
              </div>
              <h2 className="text-sm font-bold text-slate-900">{b.title}</h2>
              <div className="text-xs text-slate-600">
                Support Est: <strong>{b.estimated_support_inr ? `₹${b.estimated_support_inr.toLocaleString('en-IN')}` : 'Partner Needed'}</strong> • Credits: <strong>{b.reward_credits}</strong>
              </div>
              <div className="text-[11px] text-slate-500">Applications: {b.applications?.length || 0}</div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button onClick={() => handleApply(b.id)} className="btn-secondary text-xs py-1.5 px-3 flex-1">Apply</button>
              <button disabled={b.verified} onClick={() => handleVerify(b.id)} className="btn-success text-xs py-1.5 px-3 inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {b.verified ? 'Verified' : 'Verify'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
