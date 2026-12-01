import { useState } from 'react';
import { X } from 'lucide-react';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';

export default function AddPanchayatModal() {
  const { addPanchayatOpen, setAddPanchayatOpen, setSelectedPanchayatId, triggerRefresh, addToast } = useCivic();
  const [name, setName] = useState('');
  const [lgdCode, setLgdCode] = useState('');
  const [block, setBlock] = useState('Kundrathur');
  const [district, setDistrict] = useState('Kancheepuram');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [lat, setLat] = useState('12.9500');
  const [lng, setLng] = useState('80.0800');
  const [pop, setPop] = useState('');
  const [saving, setSaving] = useState(false);

  if (!addPanchayatOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await api.createPanchayat({
        name,
        lgd_code: lgdCode || null,
        block,
        district,
        state: stateName,
        center_lat: Number(lat),
        center_lng: Number(lng),
        population_2011: pop ? Number(pop) : null,
        ward_count: 9,
      });
      addToast(`Added Panchayat "${created.name}" to database`, 'success');
      setSelectedPanchayatId(created.id);
      setAddPanchayatOpen(false);
      triggerRefresh();
    } catch (err) {
      addToast(err.message || 'Could not add Panchayat (requires Officer/Admin role)', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Add Another Panchayat</h2>
            <p className="text-xs text-slate-500">Multi-Panchayat extensible database architecture</p>
          </div>
          <button onClick={() => setAddPanchayatOpen(false)} className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Gram Panchayat Name *</label>
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Padappai" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">LGD Code (Optional)</label>
              <input value={lgdCode} onChange={(e) => setLgdCode(e.target.value)} placeholder="e.g. 224105" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">2011 Pop (Optional)</label>
              <input type="number" value={pop} onChange={(e) => setPop(e.target.value)} placeholder="Leave empty if unknown" className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Block</label>
              <input value={block} onChange={(e) => setBlock(e.target.value)} className="w-full px-2.5 py-2 border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">District</label>
              <input value={district} onChange={(e) => setDistrict(e.target.value)} className="w-full px-2.5 py-2 border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">State</label>
              <input value={stateName} onChange={(e) => setStateName(e.target.value)} className="w-full px-2.5 py-2 border border-slate-300 rounded-lg" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Center Latitude</label>
              <input required type="number" step="0.0001" value={lat} onChange={(e) => setLat(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Center Longitude</label>
              <input required type="number" step="0.0001" value={lng} onChange={(e) => setLng(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAddPanchayatOpen(false)} className="btn-secondary text-xs">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary text-xs">{saving ? 'Saving...' : 'Save Panchayat'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

