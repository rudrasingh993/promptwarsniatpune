import { Link } from "react-router-dom";
import { Shield, ExternalLink } from "lucide-react";
import { REGULATORY_REFERENCES } from "../../utils/constants";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-[#101B32] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-800 border border-blue-500/40 text-sky-400">
                <Shield className="h-4 w-4" aria-hidden="true" />
              </div>
              <span className="text-base font-bold text-white">PrivacyShield</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">
              Intelligent Personal Data Detection & Sanitization Platform. Your Data. Your Privacy.
              Your Control.
            </p>
            <p className="mt-2 text-[11px] text-emerald-400 font-medium">
              Privacy by Design • Local Processing • Zero Document Uploads
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Platform
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/workspace" className="hover:text-white transition-colors">
                  Sanitization Workspace
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-white transition-colors">
                  Documentation & How It Works
                </Link>
              </li>
              <li>
                <Link to="/history" className="hover:text-white transition-colors">
                  Local Audit History
                </Link>
              </li>
              <li>
                <Link to="/prompt-log" className="hover:text-white transition-colors">
                  Gemini Prompt Log
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Security & Governance
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/security" className="hover:text-white transition-colors">
                  Privacy Policy & Architecture
                </Link>
              </li>
              <li>
                <Link to="/security#limitations" className="hover:text-white transition-colors">
                  Responsible-Use Advisory
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-white transition-colors">
                  Local Storage & Privacy Controls
                </Link>
              </li>
              <li>
                <a
                  href="mailto:security@privacyshield.local"
                  className="hover:text-white transition-colors"
                >
                  Contact Security Team
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white mb-3">
              Official Cybersecurity & Legal References
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              {REGULATORY_REFERENCES.map((ref) => (
                <li key={ref.url}>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-white transition-colors"
                  >
                    <span>{ref.title}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-slate-400">
          <p>
            Educational & technical sanitization instrument. Pattern matching does not constitute
            official identity verification or automatic legal compliance.
          </p>
          <p className="shrink-0">© {new Date().getFullYear()} PrivacyShield</p>
        </div>
      </div>
    </footer>
  );
}
