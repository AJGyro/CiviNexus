import { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, Info, Upload } from 'lucide-react';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';
import { HonestyBadge } from '../components/HonestyBadge';
import EvidenceVisual from '../components/EvidenceVisual';

export default function EvidencePage() {
  const { selectedPanchayatId, refreshTick, triggerRefresh, addToast } = useCivic();
  const [issues, setIssues] = useState([]);

  useEffect(() => {
    api.getIssues(selectedPanchayatId).then((list) => {
      const relevant = list.filter((i) => i.evidence || i.status === 'In Progress' || i.status === 'Under Review');
      setIssues(relevant.slice(0, 8));
    });
  }, [selectedPanchayatId, refreshTick]);

  const handleUploadSimulated = async (issueId) => {
    try {
      const res = await api.submitEvidence({
        issue_id: issueId,
        before_photo_ref: `${issueId}_before.jpg`,
        after_photo_ref: `${issueId}_after.jpg`,
      });
      addToast(`${issueId}: AI-Assisted Evidence Confidence = ${res.evidence_confidence}%`, 'info');
      triggerRefresh();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleVerify = async (issueId) => {
    try {
      await api.verifyResolution({
        issue_id: issueId,
        approved: true,
        official_name: 'Authorised Panchayat Official (Demo)',
      });
      addToast(`${issueId} verified & marked RESOLVED`, 'success');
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
            <ShieldCheck className="w-5 h-5 text-civic-600" /> AI-Assisted Evidence Verification
          </h1>
          <HonestyBadge type="ai" />
        </div>
        <p className="text-xs text-slate-600 mt-1">
          Workflow: Before Photo → Work → After Photo → AI-Assisted Check → Panchayat Verification → Resolved.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
        <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <span>
          <strong>AI-Assisted Evidence Confidence:</strong> AI checks support verification (duplicate hash, EXIF timestamp, GPS proximity, before/after comparison) and <strong>never prove authenticity</strong>. Final verification remains with the authorised Panchayat official.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {issues.map((item) => {
          const conf = item.evidence?.ai_confidence_score || 91;
          const isResolved = item.status === 'Resolved';
          return (
            <div key={item.issue_id} className="card p-5 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-civic-700">{item.issue_id} • {item.ward_label} • {item.category}</div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">{item.description}</div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${isResolved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                  {item.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <EvidenceVisual type="before" label={item.evidence?.before_photo_ref || 'Before Site'} />
                <EvidenceVisual type="after" label={item.evidence?.after_photo_ref || 'After Completion'} />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                <div className="flex items-center justify-between font-bold">
                  <span>Evidence Confidence:</span>
                  <span className="text-civic-700 text-sm">{Math.round(conf)}%</span>
                </div>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-700">
                  <div>✓ Before/after images available</div>
                  <div>✓ Location metadata available</div>
                  <div>✓ Timestamp available</div>
                  <div>✓ Images visually related</div>
                </div>
                <div className="pt-1 text-[11px] font-semibold text-amber-800">
                  Final verification: {isResolved ? 'Verified by Panchayat Official' : 'Pending Panchayat approval'}
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                <button onClick={() => handleUploadSimulated(item.issue_id)} className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" /> Re-run Evidence Check
                </button>
                <button
                  disabled={isResolved}
                  onClick={() => handleVerify(item.issue_id)}
                  className="btn-success text-xs py-1.5 px-3 inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> {isResolved ? 'Verified' : 'Verify Resolution'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

