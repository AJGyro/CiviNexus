import { useEffect, useState, useMemo } from 'react';
import { Search, PlusCircle, X, Eye } from 'lucide-react';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';

const CATEGORIES = ['All', 'Drainage', 'Water', 'Roads', 'Street Lighting', 'Sanitation', 'Waste', 'Public Safety', 'Education', 'Health', 'Welfare', 'Livelihood', 'Infrastructure', 'Other'];
const STATUSES = ['All', 'Pending', 'In Progress', 'Under Review', 'Resolved'];
const BANDS = ['All', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW'];

export default function IssuesPage() {
  const { selectedPanchayatId, refreshTick, triggerRefresh, addToast } = useCivic();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('All');
  const [status, setStatus] = useState('All');
  const [band, setBand] = useState('All');
  const [selected, setSelected] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);

  // Quick intake form state
  const [desc, setDesc] = useState('');
  const [ward, setWard] = useState('Ward 3');
  const [formCat, setFormCat] = useState('Auto');
  const [loc, setLoc] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setLoading(true);
    api
      .getIssues(selectedPanchayatId)
      .then((res) => setIssues(res))
      .catch((e) => addToast(e.message, 'error'))
      .finally(() => setLoading(false));
  }, [selectedPanchayatId, refreshTick, addToast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return issues.filter((i) => {
      if (cat !== 'All' && i.category !== cat) return false;
      if (status !== 'All' && i.status !== status) return false;
      if (band !== 'All' && i.priority_band !== band) return false;
      if (q) {
        const hay = `${i.issue_id} ${i.description} ${i.category} ${i.ward_label}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [issues, search, cat, status, band]);

  const handleSubmitIssue = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.createIssue({
        panchayat_id: selectedPanchayatId,
        ward_label: ward,
        category: formCat,
        description: desc,
        location_text: loc || `${ward} Village Area`,
      });
      addToast(`Issue ${res.issue.issue_id} classified (${res.classification.ai_classification}) — Priority ${res.priority.score}/100`, 'success');
      setDesc('');
      setLoc('');
      setCreateOpen(false);
      setSelected(res.issue);
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const bandStyle = (b) => {
    if (b === 'CRITICAL') return 'bg-red-100 text-red-800';
    if (b === 'HIGH') return 'bg-orange-100 text-orange-800';
    if (b === 'MEDIUM') return 'bg-amber-100 text-amber-800';
    return 'bg-emerald-100 text-emerald-800';
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900">Problem Intelligence</h1>
            <HonestyBadge type="synthetic" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Individual complaints are simulated because citizen-level grievance data is not publicly available. Supports English, தமிழ் & हिन्दी input.
          </p>
        </div>
        <button onClick={() => setCreateOpen(true)} className="btn-primary text-xs inline-flex items-center gap-1.5 self-start">
          <PlusCircle className="w-4 h-4" /> Submit Simulated Complaint
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search ID, description, ward..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg"
          />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white">
          {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
        </select>
        <select value={band} onChange={(e) => setBand(e.target.value)} className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white">
          {BANDS.map((b) => <option key={b} value={b}>{b === 'All' ? 'All Priority Bands' : b}</option>)}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white">
          {STATUSES.map((s) => <option key={s} value={s}>{s === 'All' ? 'All Statuses' : s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-xs">
          <thead className="bg-slate-50 text-slate-600 font-bold uppercase">
            <tr>
              <th className="px-4 py-3 text-left">Issue ID</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-left">Description</th>
              <th className="px-4 py-3 text-left">Ward</th>
              <th className="px-4 py-3 text-left">AI Priority</th>
              <th className="px-4 py-3 text-left">Status</th>
              <th className="px-4 py-3 text-left">Date</th>
              <th className="px-4 py-3 text-left">Data Tag</th>
              <th className="px-4 py-3 text-right">Inspect</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {loading ? (
              <tr><td colSpan={9} className="px-4 py-8 text-center text-slate-500">Loading issues from FastAPI...</td></tr>
            ) : (
              filtered.slice(0, 60).map((i) => (
                <tr key={i.issue_id} onClick={() => setSelected(i)} className="hover:bg-slate-50 cursor-pointer">
                  <td className="px-4 py-3 font-bold text-civic-700 whitespace-nowrap">{i.issue_id}</td>
                  <td className="px-4 py-3 font-medium whitespace-nowrap">{i.category}</td>
                  <td className="px-4 py-3 max-w-xs truncate">{i.description}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{i.ward_label}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${bandStyle(i.priority_band)}`}>
                      {i.priority_score} ({i.priority_band})
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap font-semibold">{i.status}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500">{i.reported_date}</td>
                  <td className="px-4 py-3 whitespace-nowrap"><HonestyBadge type="synthetic" text="SYNTHETIC" /></td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={(e) => { e.stopPropagation(); setSelected(i); }} className="text-civic-700 font-semibold inline-flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Issue Detail Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40">
          <div className="bg-white w-full max-w-lg h-full overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-extrabold text-civic-700">{selected.issue_id}</span>
                  <HonestyBadge type="synthetic" />
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{selected.ward_label} • {selected.reported_date}</div>
              </div>
              <button onClick={() => setSelected(null)} className="p-1 text-slate-500 hover:bg-slate-100 rounded-lg cursor-pointer"><X className="w-5 h-5" /></button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="text-[11px] font-bold uppercase text-slate-500">Description ({selected.language?.toUpperCase()})</div>
              <div className="text-sm font-bold text-slate-900">{selected.description}</div>
              <div className="text-xs text-slate-600">Location: {selected.location_text}</div>
            </div>

            <div className="p-4 rounded-xl border border-civic-200 bg-civic-50/50 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-civic-800">Explainable Priority Score</span>
                <HonestyBadge type="ai" />
              </div>
              <div className="text-2xl font-extrabold text-slate-900">
                {selected.priority_score} / 100 <span className="text-xs font-bold text-civic-700">({selected.priority_band})</span>
              </div>
              <div className="space-y-1.5">
                {Object.entries(selected.priority_explanation || {}).map(([k, val]) => (
                  <div key={k} className="text-xs">
                    <div className="flex justify-between mb-0.5">
                      <span className="text-slate-600">{k}</span>
                      <span className="font-bold">{val}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-white rounded-full overflow-hidden">
                      <div className="h-full bg-civic-600" style={{ width: `${val}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold uppercase text-slate-500 mb-2">Workflow Timeline</div>
              <div className="space-y-2.5 border-l-2 border-civic-200 ml-2 pl-4">
                {(selected.timeline || []).map((t, idx) => (
                  <div key={idx} className="relative text-xs">
                    <span className="w-2 h-2 rounded-full bg-civic-600 absolute -left-[21px] top-1" />
                    <div className="font-bold text-slate-900">{t.stage} — {t.date}</div>
                    <div className="text-slate-600">{t.note}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Submit Simulated Complaint Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50">
          <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Submit Citizen Issue (AI Triage)</h2>
              <button onClick={() => setCreateOpen(false)} className="p-1 text-slate-500"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSubmitIssue} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Description (English / தமிழ் / हिन्दी) *</label>
                <textarea
                  required
                  rows={3}
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder='Try: "மழை வந்ததும் பள்ளி அருகே தண்ணீர் தேங்கி நிற்கிறது" or "Blocked drainage near government school"'
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Category</label>
                  <select value={formCat} onChange={(e) => setFormCat(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
                    <option value="Auto">Auto-Detect (TF-IDF ML)</option>
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Ward</label>
                  <select value={ward} onChange={(e) => setWard(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
                    {[1,2,3,4,5,6,7,8,9].map((n) => <option key={n} value={`Ward ${n}`}>Ward {n}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Location Landmark</label>
                <input value={loc} onChange={(e) => setLoc(e.target.value)} placeholder="e.g. Near Government School" className="w-full px-3 py-2 border border-slate-300 rounded-lg" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary text-xs">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary text-xs">
                  {submitting ? 'Running AI Engine...' : 'Submit & Analyse'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

