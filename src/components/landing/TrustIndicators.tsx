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
    <section
      aria-label="Platform capability indicators"
      className="py-12 bg-white dark:bg-[#161714] border-b border-[#DDD7C8] dark:border-[#2B2E26]"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TRUST_METRICS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.28, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="rounded-xl border border-[#DDD7C8] dark:border-[#2B2E26] bg-[#F5F2EB]/60 dark:bg-[#0E0F0D] p-5"
            >
              <p className="text-3xl font-bold tracking-tight text-[#4A5D3F] dark:text-[#8FA97E]">
                {item.value}
              </p>
              <p className="mt-1.5 text-sm font-semibold text-[#141413] dark:text-[#F4F1EA]">
                {item.label}
              </p>
              <p className="mt-1 text-xs text-[#5C5A52] dark:text-[#A3A093] leading-relaxed">
                {item.detail}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
