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
      "Deterministic pattern & parser engine covering 14 PII & secret categories with priority overlap resolution.",
    icon: ScanSearch,
  },
  {
    title: "Luhn & Mod-36 Validation",
    description:
      "Payment cards and IMEIs undergo Mod-10 Luhn checks and GSTINs undergo Mod-36 checksum validation to prevent false positives.",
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
    <section className="py-16 bg-white dark:bg-[#161714] border-y border-[#DDD7C8] dark:border-[#2B2E26]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#4A5D3F] dark:text-[#8FA97E]">
            Capabilities
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
            Enterprise-Grade Sanitization Controls
          </h2>
          <p className="mt-2 text-sm text-[#5C5A52] dark:text-[#A3A093]">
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
              className="rounded-xl border border-[#DDD7C8] dark:border-[#2B2E26] bg-[#F5F2EB]/60 dark:bg-[#0E0F0D] p-5 hover:border-[#4A5D3F] dark:hover:border-[#7C966B] transition-colors"
            >
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#141413] dark:bg-[#F4F1EA] text-[#8FA97E] dark:text-[#4A5D3F]">
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              <h3 className="mt-3.5 text-sm font-semibold text-[#141413] dark:text-[#F4F1EA]">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5C5A52] dark:text-[#A3A093]">
                {description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
