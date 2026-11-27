import { Link } from "react-router-dom";
import { ArrowRight, Cpu, CreditCard, FileSpreadsheet, Layers, Lock, Repeat } from "lucide-react";
import { AppLayout } from "../components/layout/AppLayout";
import { Card } from "../components/common/Card";
import { Button } from "../components/common/Button";
import { ALL_ENTITY_TYPES, ENTITY_METADATA } from "../utils/constants";

export function HowItWorksPage() {
  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 space-y-10">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Technical Documentation
          </p>
          <h1 className="mt-1.5 text-3xl font-extrabold text-slate-900 dark:text-white">
            How PrivacyShield Detects and Sanitizes PII Locally
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            PrivacyShield runs a deterministic TypeScript pipeline directly inside your browser
            session. Your source documents never traverse an upload endpoint or cloud storage
            bucket.
          </p>
        </div>

        {/* Client-side architecture diagram */}
        <Card padding="lg" className="bg-white dark:bg-slate-900">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Browser-Only Execution Architecture
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
              <p className="font-bold text-blue-600 dark:text-blue-400">1. Input & Validation</p>
              <p className="mt-1.5 text-slate-600 dark:text-slate-400">
                Raw paste or .txt / .csv File API read (&le; 10 MB). Binary bytes & bad MIME types
                rejected locally.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
              <p className="font-bold text-blue-600 dark:text-blue-400">
                2. Deterministic Detection
              </p>
              <p className="mt-1.5 text-slate-600 dark:text-slate-400">
                7 modular detectors scan offsets; Luhn & ipaddr.js verify card & IP candidates;
                priority matrix resolves overlaps.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
              <p className="font-bold text-blue-600 dark:text-blue-400">
                3. Right-to-Left Redaction
              </p>
              <p className="mt-1.5 text-slate-600 dark:text-slate-400">
                Accepted matches are sorted descending by start offset and replaced cleanly without
                shifting earlier character positions.
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 p-4">
              <p className="font-bold text-emerald-700 dark:text-emerald-400">
                4. Local Blob Export
              </p>
              <p className="mt-1.5 text-slate-600 dark:text-slate-400">
                Generates sanitized-output.txt or sanitized-output.csv locally and revokes temporary
                object URLs immediately.
              </p>
            </div>
          </div>
          <p className="mt-4 text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
            <Lock className="h-4 w-4" aria-hidden="true" />
            Documents never enter any backend server. No /api/upload, /api/detect, or /api/redact
            routes exist.
          </p>
        </Card>

        {/* Entity Matrix */}
        <Card padding="lg">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            Supported PII Categories & Priority Hierarchy
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#DDD7C8] dark:border-[#2B2E26] text-[#5C5A52] dark:text-[#A3A093]">
                  <th scope="col" className="py-2.5 pr-4">
                    Code
                  </th>
                  <th scope="col" className="py-2.5 pr-4">
                    Entity Name
                  </th>
                  <th scope="col" className="py-2.5 pr-4">
                    Detection Mechanism
                  </th>
                  <th scope="col" className="py-2.5">
                    Validation
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {ALL_ENTITY_TYPES.map((type) => {
                  const meta = ENTITY_METADATA[type];
                  return (
                    <tr key={type}>
                      <td className="py-2.5 pr-4 font-mono font-bold text-slate-900 dark:text-white">
                        {meta.type}
                      </td>
                      <td className="py-2.5 pr-4 font-medium text-slate-800 dark:text-slate-200">
                        {meta.label}
                      </td>
                      <td className="py-2.5 pr-4 text-slate-600 dark:text-slate-400">
                        {meta.detectionMethod}
                      </td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-400">
                        {meta.validationLabel}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Deep Dive Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Card padding="lg" className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <CreditCard className="h-4 w-4 text-red-600" aria-hidden="true" />
              <span>Luhn Checksum Validation</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Credit card candidates (13–19 digits) are validated right-to-left using the Mod-10
              Luhn algorithm. Every second digit from the right is doubled (subtracting 9 if &gt;
              9). Only candidates whose digit sum is divisible by 10 are accepted; invalid sequences
              like 1234 5678 9012 3456 remain ordinary text.
            </p>
          </Card>

          <Card padding="lg" className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Layers className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>Overlap Resolution</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Higher-specificity identifiers take precedence over generic numeric patterns:
              CREDIT_CARD &gt; AADHAAR &gt; PAN &gt; EMAIL &gt; IPV6 &gt; IPV4 &gt; PHONE. A
              16-digit card number will never simultaneously trigger a 10-digit phone match.
            </p>
          </Card>

          <Card padding="lg" className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <Repeat className="h-4 w-4 text-purple-600" aria-hidden="true" />
              <span>Three Redaction Modes</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Choose Full Mask ([REDACTED]), Partial Mask (e.g. r***@gmail.com, XXXXXX3210,
              AXXXX1234F, XXXX-XXXX-XXXX-1111), or Consistent Pseudonymization (EMAIL_001,
              PHONE_001) with independent per-category counters.
            </p>
          </Card>

          <Card padding="lg" className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <FileSpreadsheet className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              <span>Structured CSV Processing</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              CSV files are parsed with PapaParse and sanitized cell-by-cell while sharing the
              session pseudonym map across rows. Quoted fields, embedded commas, empty cells, and
              multi-line values remain structurally intact.
            </p>
          </Card>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
          <div className="flex items-center gap-3">
            <Cpu className="h-5 w-5 text-blue-600" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Try the live workspace with synthetic demo fixtures
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Inspect all 7 categories, Luhn rejection, and side-by-side diffs in real time.
              </p>
            </div>
          </div>
          <Link to="/workspace">
            <Button rightIcon={<ArrowRight className="h-4 w-4" />}>Open Workspace</Button>
          </Link>
        </div>
      </div>
    </AppLayout>
  );
}
