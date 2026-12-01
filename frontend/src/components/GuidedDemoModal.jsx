import { useState } from 'react';
import { X, Play, CheckCircle2, ArrowRight, RotateCcw, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useCivic } from '../context/CivicContext';

export default function GuidedDemoModal() {
  const { demoOpen, setDemoOpen, setSelectedPanchayatId, triggerRefresh, addToast } = useCivic();
  const navigate = useNavigate();

  const [step, setStep] = useState(0);
  const [running, setRunning] = useState(false);
  const [liveLog, setLiveLog] = useState([]);
  const [createdIssueId, setCreatedIssueId] = useState(null);

  if (!demoOpen) return null;

  const appendLog = (title, detail, route) => {
    setLiveLog((prev) => [...prev, { title, detail, route }]);
  };

  const runLiveScenario = async () => {
    setRunning(true);
    setStep(0);
    setLiveLog([]);
    setCreatedIssueId(null);

    try {
      // Step 1: Moulivakkam & Official baseline
      setSelectedPanchayatId('gp-moulivakkam');
      setStep(1);
      const dash0 = await api.getDashboard('gp-moulivakkam');
      appendLog(
        '1–4. Moulivakkam Official Baseline Loaded',
        `LGD ${dash0.panchayat.lgd_code} | 2011 Census Pop: ${dash0.panchayat.population_2011} | ${dash0.kpis.government_works} eGramSwaraj reference works | ${dash0.kpis.open_issues} open synthetic issues.`,
        '/works'
      );
      await new Promise((r) => setTimeout(r, 700));

      // Step 5-7: Submit simulated drainage complaint & run AI classification + priority + recurrence
      setStep(2);
      const created = await api.createIssue({
        panchayat_id: 'gp-moulivakkam',
        ward_label: 'Ward 3',
        category: 'Auto',
        description: 'Blocked drainage near government school causing overflow during rain',
        location_text: 'Government High School Approach, Ward 3',
        people_affected: 0.85,
        vulnerability: 0.88,
        photo_name: 'ward3_drainage_before.jpg',
      });
      const iid = created.issue.issue_id;
      setCreatedIssueId(iid);
      appendLog(
        `5–7. Citizen Report ${iid} → AI Classification & Priority`,
        `Category: ${created.classification.ai_classification} | Severity: ${created.classification.severity_label} | Safety Risk: ${created.classification.safety_risk_label} | Priority Score: ${created.priority.score} / 100 (${created.priority.band}).`,
        '/priority'
      );
      await new Promise((r) => setTimeout(r, 750));

      // Step 8-10: Recurrence + GIS Hotspot + Prediction
      setStep(3);
      const [rec, preds] = await Promise.all([
        api.getRecurringProblems('gp-moulivakkam'),
        api.getPredictions('gp-moulivakkam'),
      ]);
      const drainCluster = rec.clusters.find((c) => c.category === 'Drainage' && c.ward_label === 'Ward 3') || rec.clusters[0];
      const drainPred = preds.predictions.find((p) => p.category === 'Drainage') || preds.predictions[0];
      appendLog(
        '8–10. DBSCAN Recurrence + Ward 3 Hotspot + Predictive Risk',
        `${drainCluster ? drainCluster.report_count : created.related_reports_detected} related drainage reports detected in Ward 3. Estimated 30-day risk: ${drainPred?.estimated_risk || 'HIGH'} (${drainPred?.confidence_pct || 74}% confidence, IMD Nov normal 373.6mm).`,
        '/map'
      );
      await new Promise((r) => setTimeout(r, 750));

      // Step 11-12: Resolver Matching & Panchayat Approval
      setStep(4);
      const bestOrg = created.resolver_preview?.best_match;
      await api.approveResolver({
        issue_id: iid,
        organisation_id: bestOrg?.organisation_id || 'org-sanitation',
        decision: 'Approve',
        notes: 'Guided Demo: Approved statutory Panchayat Sanitation & Drainage Wing',
      });
      appendLog(
        '11–12. Policy-Driven Resolver Match & Panchayat Approval',
        `Track: ${created.resolver_preview?.policy_track || 'STATUTORY'} | Approved: ${bestOrg?.organisation_name || 'Panchayat Sanitation & Drainage Wing'} (${bestOrg?.match_score || 92}% match).`,
        '/resolver'
      );
      await new Promise((r) => setTimeout(r, 750));

      // Step 13-15: Upload before/after evidence, AI confidence check, Panchayat verification
      setStep(5);
      const evRes = await api.submitEvidence({
        issue_id: iid,
        before_photo_ref: 'ward3_drainage_before.jpg',
        after_photo_ref: 'ward3_drainage_cleaned_after.jpg',
      });
      await api.verifyResolution({
        issue_id: iid,
        approved: true,
        official_name: 'Kundrathur Panchayat Secretary (Demo)',
        remarks: 'Desilting verified on site during guided demo',
      });
      appendLog(
        '13–15. Evidence Confidence & Official Verification → RESOLVED',
        `AI-Assisted Evidence Confidence: ${evRes.evidence_confidence}% (${evRes.confidence_tier}) | Official Panchayat sign-off recorded | Status: RESOLVED.`,
        '/evidence'
      );
      await new Promise((r) => setTimeout(r, 650));

      // Step 16: Dashboard & Village Priority Report updated
      setStep(6);
      triggerRefresh();
      appendLog(
        '16. Dashboard & Village Priority Report Updated',
        'Resolution counts, Ward 3 hotspot status, and Village Priority Report refreshed live from FastAPI/SQLite.',
        '/reports'
      );
      addToast(`Full CIVICNEXUS Demo completed (${iid} resolved)`, 'success');
    } catch (err) {
      addToast(`Demo error: ${err.message}`, 'error');
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[88vh] flex flex-col overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <span className="badge-ai">END-TO-END LIVE BACKEND WALKTHROUGH</span>
            <h2 className="text-lg font-bold text-slate-900 mt-1">
              CIVICNEXUS 16-Step Drainage Governance Demo
            </h2>
          </div>
          <button onClick={() => setDemoOpen(false)} className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 bg-white">
          <div className="text-xs text-slate-600">
            Executes real FastAPI + scikit-learn + SQLite endpoints for Moulivakkam Ward 3.
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setLiveLog([]);
                setStep(0);
              }}
              className="btn-secondary text-xs py-1.5 px-3 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear Log
            </button>
            <button
              onClick={runLiveScenario}
              disabled={running}
              className="btn-primary text-xs py-1.5 px-3 inline-flex items-center gap-1.5"
            >
              {running ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              {running ? 'Running Live Pipeline...' : 'LAUNCH CIVICNEXUS DEMO'}
            </button>
          </div>
        </div>

        <div className="px-6 pt-3">
          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <div className="h-full bg-civic-600 transition-all duration-500" style={{ width: `${Math.round((step / 6) * 100)}%` }} />
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {liveLog.length === 0 ? (
            <div className="p-6 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500 space-y-2">
              <p className="font-semibold text-slate-700">Ready to run the live 16-step governance story:</p>
              <p>
                Moulivakkam Official Baseline → Citizen Drainage Report near Govt School → TF-IDF Classification → Weighted Priority Score → DBSCAN Cluster → GIS Hotspot → IMD Risk Estimate → Statutory Resolver Approval → Evidence Confidence → Official Verification → Live Report Update.
              </p>
            </div>
          ) : (
            liveLog.map((entry, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-sm font-bold text-slate-900">{entry.title}</div>
                    <div className="text-xs text-slate-700 mt-0.5 leading-relaxed">{entry.detail}</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setDemoOpen(false);
                    navigate(entry.route);
                  }}
                  className="text-xs font-semibold text-civic-700 hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  Inspect <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>{createdIssueId ? `Demo Issue ID: ${createdIssueId}` : 'Target: Moulivakkam (LGD 224091)'}</span>
          <span>Synthetic Grievance + Official Baseline</span>
        </div>
      </div>
    </div>
  );
}

