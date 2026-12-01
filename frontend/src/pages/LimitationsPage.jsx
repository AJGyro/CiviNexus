import { AlertCircle, CheckCircle2, XCircle } from 'lucide-react';

const LIMITATIONS = [
  'Individual citizen grievance data is not publicly available.',
  'Prototype complaint records are simulated (data_type = "synthetic").',
  'AI predictions are estimated risks based on historical patterns and IMD normals, not guaranteed predictions.',
  'Resolver matching is a prototype recommendation system; officials retain final routing authority.',
  'Evidence analysis provides an AI-assisted confidence score, not proof of authenticity.',
  'Government datasets (Census 2011, LGD, eGramSwaraj, Tenders) may carry different update dates.',
  'Public tender data does not necessarily represent completed physical work.',
];

const CLAIMS = [
  { ok: true, text: 'CIVICNEXUS adds an intelligence and decision-support layer on top of public governance data.' },
  { ok: true, text: 'Public government sources (LGD, Census 2011, IMD, eGramSwaraj format) provide baseline context.' },
  { ok: true, text: 'Authorised Panchayat officials retain final decision-making and verification authority.' },
  { ok: false, text: 'Does NOT scrape, reverse-engineer, or bypass the Meri Panchayat mobile app or private APIs.' },
  { ok: false, text: 'Does NOT replace Meri Panchayat or claim all complaints are real citizen submissions.' },
  { ok: false, text: 'Does NOT route every problem to an NGO or assume Panchayat funding automatically exists.' },
];

export default function LimitationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-civic-600" /> System Limitations & Academic Honesty
        </h1>
        <p className="text-xs text-slate-600 mt-1">
          Transparent engineering documentation for AICTE Rural Internship evaluators and Panchayat stakeholders.
        </p>
      </div>

      <div className="card p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Current Prototype Limitations</h2>
        <ul className="space-y-2 text-xs text-slate-700 list-disc pl-5">
          {LIMITATIONS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="card p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Scope & Integrity Commitments</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {CLAIMS.map((c, idx) => (
            <div
              key={idx}
              className={`p-3 rounded-lg border flex items-start gap-2 ${
                c.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'
              }`}
            >
              {c.ok ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
              <span>{c.text}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

