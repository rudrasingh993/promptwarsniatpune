import { ShieldCheck, Lock, EyeOff, AlertTriangle, ExternalLink, ServerOff } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { Card } from "../components/common/Card";
import { REGULATORY_REFERENCES, USER_ADVISORIES } from "../utils/constants";

export function SecurityPage() {
  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Security & Privacy Transparency
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold text-slate-900 dark:text-white">
            Zero-Upload Privacy Model & Security Boundaries
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            PrivacyShield is engineered so your raw documents and detected identifiers never leave
            your browser. Review our network boundaries, storage rules, and limitations below.
          </p>
        </div>

        {/* Network Flow Diagram */}
        <Card padding="lg" className="space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Network Flow Boundary Diagram
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-xl border-2 border-emerald-300 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/20 p-4 space-y-2">
              <div className="flex items-center gap-2 font-bold text-emerald-800 dark:text-emerald-300">
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>PATH A: Document Sanitization (100% Local)</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 font-mono">
                Browser Memory &rarr; File API / PapaParse &rarr; PII Detectors &rarr; Luhn &amp;
                ipaddr.js &rarr; Offset Redaction &rarr; Blob Download
              </p>
              <p className="text-emerald-700 dark:text-emerald-400">
                Zero network requests. No original text, filenames, or PII ever leave this path.
              </p>
            </div>

            <div className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20 p-4 space-y-2">
              <div className="flex items-center gap-2 font-bold text-blue-800 dark:text-blue-300">
                <ServerOff className="h-4 w-4" aria-hidden="true" />
                <span>PATH B: Optional Google Cloud Services (Metadata Only)</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300 font-mono">
                UI Rule / Audit Trigger &rarr; POST /api/ai/explain-rule or /api/cloud/audit-sync
                &rarr; Zod Strict Check &rarr; Google Gemini (@google/genai) / Cloud Firestore
              </p>
              <p className="text-blue-700 dark:text-blue-400">
                Receives generic rule metadata or aggregate non-PII counts only when enabled.
                Rejects any document, filename, or raw PII fields with HTTP 400.
              </p>
            </div>
          </div>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card padding="md" className="space-y-2">
            <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              No Document Persistence
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Source text, sanitized text, and pseudonym maps stay strictly in React memory.
              Reloading or clicking Clear Session discards them. IndexedDB stores aggregate counts
              only.
            </p>
          </Card>

          <Card padding="md" className="space-y-2">
            <EyeOff className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Zero Third-Party Analytics
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              No Google Analytics, session replay, tracking pixels, or external error telemetry are
              bundled. Strict Content Security Policy restricts connections to same-origin.
            </p>
          </Card>

          <Card padding="md" className="space-y-2">
            <Lock className="h-5 w-5 text-purple-600" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              XSS & CSV Injection Defense
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              All uploaded text is rendered as escaped React nodes without HTML interpretation. CSV
              exports preserve RFC-4180 quoting and neutralize dangerous spreadsheet formula
              prefixes.
            </p>
          </Card>
        </div>

        {/* Limitations & Advisories */}
        <Card
          id="limitations"
          padding="lg"
          className="border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/20 space-y-3"
        >
          <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200">
            <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            <h2 className="text-base font-bold">
              Security Limitations & Responsible-Use Disclaimer
            </h2>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-amber-900 dark:text-amber-200">
            {USER_ADVISORIES.map((item) => (
              <li key={item}>{item}</li>
            ))}
            <li>
              JavaScript garbage collection is not a cryptographic memory-zeroization guarantee;
              close sensitive browser tabs after completing confidential work on shared machines.
            </li>
          </ul>
        </Card>

        <Card padding="lg" className="space-y-3">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Legal & Cybersecurity Reference Links (Educational Only)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {REGULATORY_REFERENCES.map((ref) => (
              <a
                key={ref.url}
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs hover:border-blue-400 transition-colors"
              >
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {ref.title}
                </span>
                <ExternalLink className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              </a>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
