import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  ArrowRight,
  Eye,
  FileCheck2,
  Sparkles,
  Megaphone,
  CheckCircle2,
} from "lucide-react";
import { Button } from "../common/Button";
import { Badge } from "../common/Badge";

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-white via-[#F5F7FB] to-[#F5F7FB] dark:from-slate-950 dark:via-[#080F1D] dark:to-[#080F1D]">
      {/* Formal Portal Advisory Strip inspired by cybercrime.gov.in */}
      <div className="bg-amber-50 dark:bg-amber-950/40 border-b border-amber-200 dark:border-amber-900/60 py-2 px-4">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2 text-xs text-amber-900 dark:text-amber-200">
          <div className="flex items-center gap-2 font-medium">
            <Megaphone className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
            <span>
              <strong>PUBLIC PRIVACY ADVISORY:</strong> All document scanning, Luhn card
              validation, and redaction run 100% locally in your browser. Zero document uploads.
            </span>
          </div>
          <Link
            to="/security"
            className="font-semibold text-blue-700 dark:text-blue-400 hover:underline shrink-0"
          >
            Read Security Architecture &rarr;
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/60 px-3.5 py-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 mb-5">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>100% Local Document Processing</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#101B32] dark:text-white leading-[1.12]">
              Your Sensitive Data Deserves Better Protection.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Detect, classify and sanitize sensitive information directly in your browser. No
              document uploads. No unnecessary data exposure.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <Link to="/workspace">
                <Button size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  Start Sanitizing
                </Button>
              </Link>
              <Link to="/security">
                <Button variant="outline" size="lg" leftIcon={<Lock className="h-4 w-4" />}>
                  Explore Security
                </Button>
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Zero Uploads Required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Mod-10 Luhn Verified
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                Supports .txt, .csv &amp; Raw Text (&le; 10 MB)
              </span>
            </div>
          </motion.div>

          {/* Animated Instrument Preview Card */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl overflow-hidden">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-[#101B32] px-4 py-3 text-white">
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <FileCheck2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
                  <span>Browser Sanitization Pipeline</span>
                </div>
                <Badge variant="success">ZERO UPLOAD</Badge>
              </div>

              <div className="p-5 space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 font-mono text-xs space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-sans font-semibold text-slate-500">
                    <span>ORIGINAL INPUT (IN-MEMORY)</span>
                    <span className="text-red-600 dark:text-red-400">7 ENTITIES</span>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    Email:{" "}
                    <span className="rounded px-1 bg-blue-100 text-blue-900 dark:bg-blue-900/60 dark:text-blue-200">
                      demo.user@example.test
                    </span>
                    <br />
                    PAN:{" "}
                    <span className="rounded px-1 bg-orange-100 text-orange-900 dark:bg-orange-900/60 dark:text-orange-200">
                      ABCDE1234F
                    </span>{" "}
                    • Card:{" "}
                    <span className="rounded px-1 bg-red-100 text-red-900 dark:bg-red-900/60 dark:text-red-200">
                      4111 1111 1111 1111
                    </span>
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs font-medium text-blue-600 dark:text-blue-400">
                  <motion.div
                    animate={prefersReducedMotion ? undefined : { y: [0, -3, 0] }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: "easeInOut" }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 px-3 py-1 border border-blue-200 dark:border-blue-800"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Deterministic Offset Replacement</span>
                  </motion.div>
                </div>

                <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 font-mono text-xs space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-sans font-semibold text-emerald-700 dark:text-emerald-400">
                    <span>SANITIZED OUTPUT (PARTIAL / PSEUDO)</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3" aria-hidden="true" /> VERIFIED
                    </span>
                  </div>
                  <p className="text-slate-800 dark:text-slate-200 leading-relaxed">
                    Email: <span className="font-semibold text-emerald-700 dark:text-emerald-300">EMAIL_001</span>
                    <br />
                    PAN: <span className="font-semibold text-emerald-700 dark:text-emerald-300">AXXXX1234F</span>{" "}
                    • Card:{" "}
                    <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                      XXXX-XXXX-XXXX-1111
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
