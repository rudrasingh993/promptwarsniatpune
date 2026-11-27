import { motion, useReducedMotion } from "framer-motion";

const TRUST_METRICS = [
  {
    value: "14",
    label: "Supported PII Categories",
    detail:
      "Email, Mobile, IPv4/IPv6, PAN, Aadhaar, Cards, GSTIN, Passport, IFSC, UPI, MAC, IMEI & Secrets",
  },
  {
    value: "3",
    label: "Redaction Modes",
    detail: "Full Masking, Partial Masking & Consistent Pseudonymization",
  },
  {
    value: "2",
    label: "Structured File Formats",
    detail: "Native browser parsing for .txt and .csv plus raw text",
  },
  {
    value: "0",
    label: "Document Uploads Required",
    detail: "Zero original bytes leave your device during sanitization",
  },
];

export function TrustIndicators() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section aria-label="Platform capability indicators" className="py-10 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TRUST_METRICS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.28, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-5"
            >
              <p className="text-3xl font-extrabold text-[#2563EB] dark:text-blue-400">
                {item.value}
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {item.label}
              </p>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{item.detail}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
