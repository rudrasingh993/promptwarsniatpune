import { motion, useReducedMotion } from "framer-motion";
import {
  ScanSearch,
  CreditCard,
  EyeOff,
  ShieldAlert,
  Repeat,
  Laptop,
  BarChart3,
  FileDown,
} from "lucide-react";

const FEATURES = [
  {
    title: "Intelligent Detection",
    description:
      "Deterministic pattern & parser engine covering Email, Indian Mobile, IPv4, IPv6, PAN, Aadhaar, and Credit Cards with priority overlap resolution.",
    icon: ScanSearch,
  },
  {
    title: "Luhn Validation",
    description:
      "13–19 digit card candidates undergo full Mod-10 Luhn checksum validation so ordinary numeric strings are never falsely redacted.",
    icon: CreditCard,
  },
  {
    title: "Partial Masking",
    description:
      "Category-aware partial masking (e.g. r***@gmail.com, XXXXXX3210, AXXXX1234F) preserves minimal verification context.",
    icon: EyeOff,
  },
  {
    title: "Full Masking",
    description:
      "Replaces every detected sensitive identifier with a customizable uniform label such as [REDACTED] for strict confidentiality.",
    icon: ShieldAlert,
  },
  {
    title: "Consistent Pseudonymization",
    description:
      "Maps identical normalized identifiers to deterministic tokens (EMAIL_001, PHONE_001) across a document or session.",
    icon: Repeat,
  },
  {
    title: "Local Privacy",
    description:
      "All file reading, CSV parsing, detection, diffing, and IndexedDB aggregate history stay strictly inside your browser.",
    icon: Laptop,
  },
  {
    title: "Audit Reporting",
    description:
      "Real-time occurrence counts, unique entity tallies, category distribution charts, and export summaries without storing raw PII.",
    icon: BarChart3,
  },
  {
    title: "Secure Export",
    description:
      "One-click local Blob downloads for sanitized-output.txt and RFC-4180 escaped sanitized-output.csv with formula neutralization.",
    icon: FileDown,
  },
];

export function FeatureGrid() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="py-16 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Capabilities
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Enterprise-Grade Sanitization Controls
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Built with strict offset integrity, RFC-compliant CSV handling, and zero-trust data
            isolation.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FEATURES.map(({ title, description, icon: Icon }, idx) => (
            <motion.div
              key={title}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.25, delay: idx * 0.04, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/60 p-5 hover:border-blue-300 dark:hover:border-blue-800 transition-colors"
            >
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#101B32] text-sky-400">
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <h3 className="mt-3.5 text-sm font-semibold text-slate-900 dark:text-white">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
