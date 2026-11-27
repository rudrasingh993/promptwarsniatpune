import { ExternalLink, Scale } from "lucide-react";
import { REGULATORY_REFERENCES } from "../../utils/constants";
import { Card } from "../common/Card";

export function SecurityReferences() {
  return (
    <section className="py-14 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-start gap-3 mb-6">
          <div className="rounded-lg bg-amber-50 dark:bg-amber-950/60 p-2 text-amber-700 dark:text-amber-400">
            <Scale className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Regulatory & Cybersecurity References
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Educational resources only—not legal advice. Using PrivacyShield does not
              automatically make an organization legally compliant; always pair technical
              sanitization with organizational review.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {REGULATORY_REFERENCES.map((ref) => (
            <a
              key={ref.url}
              href={ref.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block focus-visible:outline-2 rounded-xl"
            >
              <Card interactive padding="md" className="h-full">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {ref.title}
                  </h3>
                  <ExternalLink className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
                </div>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                  {ref.description}
                </p>
              </Card>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
