import { Upload, SlidersHorizontal, Download } from "lucide-react";
import { Card } from "../common/Card";

const STEPS = [
  {
    step: "01",
    title: "Upload or paste your document",
    description:
      "Paste raw text from your clipboard, drag and drop a .txt or .csv file (up to 10 MB), or load synthetic sample data with one click.",
    icon: Upload,
  },
  {
    step: "02",
    title: "Detect and configure sensitive information",
    description:
      "The deterministic browser engine detects 14 PII categories, validates cards/IMEIs via Luhn & GSTINs via Mod-36, and lets you select Full, Partial, or Pseudonymized redaction.",
    icon: SlidersHorizontal,
  },
  {
    step: "03",
    title: "Preview and download the sanitized document",
    description:
      "Inspect the live side-by-side comparison and entity statistics, verify audit counts, and export sanitized-output.txt or sanitized-output.csv locally.",
    icon: Download,
  },
];

export function HowItWorks() {
  return (
    <section className="py-16 bg-[var(--ps-bg)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#4A5D3F] dark:text-[#8FA97E]">
            Workflow
          </p>
          <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA]">
            Three-Step Local Sanitization Workflow
          </h2>
          <p className="mt-2 text-sm text-[#5C5A52] dark:text-[#A3A093]">
            Designed for security analysts, compliance teams, developers, and everyday users.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {STEPS.map(({ step, title, description, icon: Icon }) => (
            <Card key={step} interactive padding="lg" className="relative">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2EA] dark:bg-[#1D2319] text-[#4A5D3F] dark:text-[#8FA97E] border border-[#C9D3BF] dark:border-[#333D2C]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <span className="font-mono text-xs font-semibold text-[#5C5A52] dark:text-[#A3A093]">
                  STEP {step}
                </span>
              </div>
              <h3 className="mt-4 text-base font-semibold text-[#141413] dark:text-[#F4F1EA]">
                {title}
              </h3>
              <p className="mt-2 text-sm text-[#5C5A52] dark:text-[#A3A093] leading-relaxed">
                {description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
