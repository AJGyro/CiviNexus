import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, Send, CheckCircle2, MapPin, Camera, Navigation } from 'lucide-react';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';
import { captureFieldPhoto, getCurrentGpsCoordinates, isNativeMobile } from '../services/nativeBridge';

const PIPELINE_STAGES = ['Submitted', 'AI Analysed', 'Prioritised', 'Assigned', 'In Progress', 'Verification', 'Resolved'];
const CATS = ['Auto', 'Drainage', 'Water', 'Roads', 'Street Lighting', 'Sanitation', 'Waste', 'Public Safety', 'Education', 'Health', 'Welfare', 'Livelihood', 'Infrastructure'];

export default function CitizenPortalPage() {
  const { selectedPanchayatId, refreshTick, triggerRefresh, addToast } = useCivic();
  const [issues, setIssues] = useState([]);
  const [category, setCategory] = useState('Auto');
  const [description, setDescription] = useState('');
  const [ward, setWard] = useState('Ward 3');
  const [locationText, setLocationText] = useState('');
  const [gpsCoords, setGpsCoords] = useState(null);
  const [photoName, setPhotoName] = useState('');
  const [photoPreview, setPhotoPreview] = useState(null);
  const [consent, setConsent] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  useEffect(() => {
    api.getIssues(selectedPanchayatId).then((list) => setIssues(list.slice(0, 12)));
  }, [selectedPanchayatId, refreshTick]);

  const handleUseGps = async () => {
    try {
      const coords = await getCurrentGpsCoordinates();
      setGpsCoords(coords);
      addToast(`GPS locked: ${coords.latitude}, ${coords.longitude}`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleNativeCamera = async () => {
    try {
      const res = await captureFieldPhoto();
      if (res) {
        setPhotoName(res.filename);
        setPhotoPreview(res.dataUrl);
        addToast('Field photo captured via device camera', 'success');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!consent) {
      addToast('Please confirm consent before submitting.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.createIssue({
        panchayat_id: selectedPanchayatId,
        ward_label: ward,
        category,
        description,
        location_text: locationText || `${ward} Habitation`,
        latitude: gpsCoords?.latitude ?? null,
        longitude: gpsCoords?.longitude ?? null,
        consent_given: consent,
        photo_name: photoName || null,
      });
      setLastResult(res);
      setDescription('');
      setLocationText('');
      setPhotoName('');
      setPhotoPreview(null);
      setGpsCoords(null);
      addToast(`Report ${res.issue.issue_id} submitted & scored (${res.priority.score}/100)`, 'success');
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-civic-600" /> Citizen Portal
            </h1>
            <HonestyBadge type="synthetic" />
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Report a Problem • Track My Reports • Village Issues • Village Map • Community Initiatives
          </p>
        </div>
        <div className="flex gap-2 text-xs">
          <Link to="/map" className="btn-secondary py-1.5 px-3 inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" /> Village Map
          </Link>
          <Link to="/bounty" className="btn-secondary py-1.5 px-3">Community Initiatives</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Report Form */}
        <div className="lg:col-span-5 card p-5 space-y-4">
          <h2 className="text-base font-bold text-slate-900">Report a Problem</h2>
          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white">
                  {CATS.map((c) => <option key={c} value={c}>{c === 'Auto' ? 'Auto-Detect (AI)' : c}</option>)}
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
              <label className="block font-semibold text-slate-700 mb-1">Description (English / தமிழ் / हिन्दी) *</label>
              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe problem and nearest landmark..."
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700">Location / Street &amp; GPS</label>
              <div className="flex gap-2">
                <input value={locationText} onChange={(e) => setLocationText(e.target.value)} placeholder="e.g. Near Government School" className="flex-1 px-3 py-2 border border-slate-300 rounded-lg" />
                <button type="button" onClick={handleUseGps} className="btn-secondary text-xs py-2 px-3 inline-flex items-center gap-1 shrink-0">
                  <Navigation className="w-3.5 h-3.5 text-civic-600" /> Use GPS
                </button>
              </div>
              {gpsCoords && (
                <div className="text-[11px] font-semibold text-emerald-700">
                  GPS Locked: {gpsCoords.latitude}, {gpsCoords.longitude}
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block font-semibold text-slate-700">Field Photo</label>
              <div className="flex flex-wrap items-center gap-2">
                {isNativeMobile() && (
                  <button type="button" onClick={handleNativeCamera} className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center gap-1">
                    <Camera className="w-3.5 h-3.5" /> Take Photo
                  </button>
                )}
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={(e) => setPhotoName(e.target.files?.[0]?.name || '')}
                  className="text-xs text-slate-600"
                />
              </div>
              {photoPreview && (
                <img src={photoPreview} alt="Captured field preview" className="h-24 rounded-lg border border-slate-200 object-cover" />
              )}
            </div>

            <label className="flex items-start gap-2 text-[11px] text-slate-600 cursor-pointer">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
              <span>I consent to share this civic issue with the Panchayat governance workflow (personal contact details remain protected).</span>
            </label>

            <button type="submit" disabled={submitting} className="btn-primary w-full text-xs py-2.5 inline-flex items-center justify-center gap-1.5">
              <Send className="w-3.5 h-3.5" /> {submitting ? 'Analysing via FastAPI AI...' : 'Submit Report'}
            </button>
          </form>

          {lastResult && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
              <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> AI Analysis Complete ({lastResult.issue.issue_id})
              </div>
              <div>Category: <strong>{lastResult.classification.ai_classification}</strong></div>
              <div>Priority Score: <strong>{lastResult.priority.score} / 100 ({lastResult.priority.band})</strong></div>
              <div>Suggested Track: <strong>{lastResult.resolver_preview?.policy_track}</strong> ({lastResult.resolver_preview?.best_match?.organisation_name})</div>
            </div>
          )}
        </div>

        {/* Track Reports & 7-Stage Status Pipeline */}
        <div className="lg:col-span-7 space-y-4">
          <div className="card p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Citizen Resolution Lifecycle</h2>
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              {PIPELINE_STAGES.map((st, idx) => (
                <div key={st} className="flex items-center gap-1.5">
                  <span className="px-2 py-1 rounded bg-civic-50 border border-civic-200 font-semibold text-civic-800">{st}</span>
                  {idx < PIPELINE_STAGES.length - 1 && <span className="text-slate-400">→</span>}
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Track My Reports &amp; Recent Village Issues</h2>
            <div className="divide-y divide-slate-100">
              {issues.map((i) => (
                <div key={i.issue_id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{i.issue_id}: {i.description}</div>
                    <div className="text-slate-500 mt-0.5">{i.ward_label} • {i.category} • {i.reported_date}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2 py-0.5 rounded bg-slate-100 font-bold">{i.status}</span>
                    <span className="font-bold text-civic-700">{i.priority_score}/100</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
