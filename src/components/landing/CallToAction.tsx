import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "../common/Button";

export function CallToAction() {
  return (
    <section className="py-14 bg-[#101B32] text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 mb-2">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Ready in Your Browser</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Sanitize Sensitive Documents Without Uploading Them.
          </h2>
          <p className="mt-2 text-sm text-slate-300 max-w-xl">
            Load the synthetic demo fixture or paste your own text/CSV to inspect live detection,
            Luhn checks, and side-by-side redaction.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 shrink-0">
          <Link to="/workspace">
            <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
              Launch Workspace
            </Button>
          </Link>
          <Link to="/how-it-works">
            <Button
              variant="outline"
              size="lg"
              className="!bg-slate-800 !text-white !border-slate-700 hover:!bg-slate-700"
            >
              Read Documentation
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
