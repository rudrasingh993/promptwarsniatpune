import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  ShieldCheck,
  Lock,
  ArrowRight,
  Eye,
  FileCheck2,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { Button } from "../common/Button";
import { Badge } from "../common/Badge";

export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-[#DDD7C8] dark:border-[#2B2E26] bg-[#F5F2EB] dark:bg-[#0E0F0D]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-[#C9D3BF] dark:border-[#333D2C] bg-[#EEF2EA] dark:bg-[#1D2319] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#35442C] dark:text-[#A7BE96] mb-6">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>100% Local Document Processing</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#141413] dark:text-[#F4F1EA] leading-[1.1]">
              Your Sensitive Data Deserves Better Protection.
            </h1>

            <p className="mt-5 text-base sm:text-lg text-[#5C5A52] dark:text-[#A3A093] max-w-2xl leading-relaxed">
              Detect, classify and sanitize sensitive information directly in your browser. No
              document uploads. No unnecessary data exposure.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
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

            <div className="mt-8 pt-6 border-t border-[#DDD7C8] dark:border-[#2B2E26] flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#5C5A52] dark:text-[#A3A093]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#4A5D3F] dark:text-[#7C966B]"
                  aria-hidden="true"
                />
                Zero Uploads Required
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#4A5D3F] dark:text-[#7C966B]"
                  aria-hidden="true"
                />
                Mod-10 Luhn &amp; Mod-36 Verified
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2
                  className="h-3.5 w-3.5 text-[#4A5D3F] dark:text-[#7C966B]"
                  aria-hidden="true"
                />
                .txt, .csv &amp; Raw Text (&le; 10 MB)
              </span>
            </div>
          </motion.div>

          {/* Minimalist Architectural Instrument Preview */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="rounded-2xl border border-[#DDD7C8] dark:border-[#2B2E26] bg-white dark:bg-[#161714] shadow-lg overflow-hidden">
              <div className="flex items-center justify-between border-b border-[#2B2E26] bg-[#141413] px-4 py-3 text-[#F4F1EA]">
                <div className="flex items-center gap-2 text-xs font-medium tracking-wide">
                  <FileCheck2 className="h-4 w-4 text-[#8FA97E]" aria-hidden="true" />
                  <span>Browser Sanitization Pipeline</span>
                </div>
                <Badge variant="success">ZERO UPLOAD</Badge>
              </div>

              <div className="p-5 space-y-4">
                <div className="rounded-xl border border-[#DDD7C8] dark:border-[#2B2E26] bg-[#F5F2EB] dark:bg-[#0E0F0D] p-3.5 font-mono text-xs space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-sans font-semibold uppercase tracking-wider text-[#5C5A52] dark:text-[#A3A093]">
                    <span>Original Input (In-Memory)</span>
                    <span className="text-[#991B1B] dark:text-[#FCA5A5]">7 Entities</span>
                  </div>
                  <p className="text-[#141413] dark:text-[#F4F1EA] leading-relaxed">
                    Email:{" "}
                    <span className="rounded px-1 bg-white border border-[#DDD7C8] text-[#141413] dark:bg-[#1E201B] dark:border-[#2B2E26] dark:text-[#F4F1EA]">
                      demo.user@example.test
                    </span>
                    <br />
                    PAN:{" "}
                    <span className="rounded px-1 bg-white border border-[#DDD7C8] text-[#141413] dark:bg-[#1E201B] dark:border-[#2B2E26] dark:text-[#F4F1EA]">
                      ABCDE1234F
                    </span>{" "}
                    • Card:{" "}
                    <span className="rounded px-1 bg-white border border-[#DDD7C8] text-[#141413] dark:bg-[#1E201B] dark:border-[#2B2E26] dark:text-[#F4F1EA]">
                      4111 1111 1111 1111
                    </span>
                  </p>
                </div>

                <div className="flex items-center justify-center">
                  <motion.div
                    animate={prefersReducedMotion ? undefined : { y: [0, -2, 0] }}
                    transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF2EA] dark:bg-[#1D2319] px-3 py-1 border border-[#C9D3BF] dark:border-[#333D2C] text-[11px] font-medium text-[#35442C] dark:text-[#A7BE96]"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Deterministic Offset Replacement</span>
                  </motion.div>
                </div>

                <div className="rounded-xl border border-[#C9D3BF] dark:border-[#333D2C] bg-[#EEF2EA]/60 dark:bg-[#1D2319]/60 p-3.5 font-mono text-xs space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-sans font-semibold uppercase tracking-wider text-[#35442C] dark:text-[#A7BE96]">
                    <span>Sanitized Output</span>
                    <span className="inline-flex items-center gap-1">
                      <Eye className="h-3 w-3" aria-hidden="true" /> Verified
                    </span>
                  </div>
                  <p className="text-[#141413] dark:text-[#F4F1EA] leading-relaxed">
                    Email:{" "}
                    <span className="font-semibold text-[#35442C] dark:text-[#A7BE96]">
                      EMAIL_001
                    </span>
                    <br />
                    PAN:{" "}
                    <span className="font-semibold text-[#35442C] dark:text-[#A7BE96]">
                      AXXXX1234F
                    </span>{" "}
                    • Card:{" "}
                    <span className="font-semibold text-[#35442C] dark:text-[#A7BE96]">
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
