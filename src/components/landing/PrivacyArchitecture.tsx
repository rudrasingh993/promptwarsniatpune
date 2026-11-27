import {
  Building2,
  HeartPulse,
  Landmark,
  Briefcase,
  UserCheck,
  Lock,
  Cpu,
  Globe,
} from "lucide-react";
import { Card } from "../common/Card";

const TARGET_DOMAINS = [
  {
    title: "Government & Public Sector",
    items: "Administrative records, citizen grievances, official advisories",
    icon: Landmark,
  },
  {
    title: "Healthcare Institutions",
    items: "Clinical notes, patient support logs, anonymized research exports",
    icon: HeartPulse,
  },
  {
    title: "Financial Services",
    items: "Transaction logs, KYC ticket excerpts, customer support transcripts",
    icon: Building2,
  },
  {
    title: "Corporate Teams",
    items: "Employee records, resumes, incident post-mortems, internal reports",
    icon: Briefcase,
  },
  {
    title: "Individual Users",
    items: "Personal documents, email threads, AI-ready prompt sanitization",
    icon: UserCheck,
  },
];

export function PrivacyArchitecture() {
  return (
    <section className="py-16 bg-[var(--ps-bg)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div>
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Architecture
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Privacy by Design: Zero Document Transmission
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Your source document stays strictly inside browser memory. Only optional educational
              rule queries—containing zero document data—can reach the serverless Gemini assistant.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-5">
            <Card padding="lg" className="border-emerald-200 dark:border-emerald-900/60">
              <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-400 font-semibold text-sm">
                <Cpu className="h-5 w-5" aria-hidden="true" />
                <span>1. Local Browser Sandbox</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                File reading (File API), CSV parsing (PapaParse), PII regex & ipaddr.js validation,
                Luhn checks, overlap resolution, and Blob exports run locally in TypeScript.
              </p>
            </Card>

            <Card padding="lg" className="border-blue-200 dark:border-blue-900/60">
              <div className="flex items-center gap-2.5 text-blue-700 dark:text-blue-400 font-semibold text-sm">
                <Lock className="h-5 w-5" aria-hidden="true" />
                <span>2. IndexedDB Aggregate Persistence</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Only user preferences, aggregate entity counts, and prompt metadata are stored in
                local IndexedDB. Original text and raw PII values are never persisted.
              </p>
            </Card>

            <Card padding="lg" className="border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2.5 text-slate-800 dark:text-slate-200 font-semibold text-sm">
                <Globe className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <span>3. Optional Google Cloud Services</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                Google Gemini (<code className="font-mono text-[11px]">@google/genai</code>)
                explains generic detection rules, optional Cloud Firestore syncs aggregate counts
                only, and Cloud Run hosts the hardened container.
              </p>
            </Card>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Built for Sensitive Operational Domains
          </h3>
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {TARGET_DOMAINS.map(({ title, items, icon: Icon }) => (
              <Card key={title} padding="sm">
                <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                <p className="mt-2.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {title}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{items}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
