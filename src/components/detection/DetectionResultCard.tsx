import { motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, HelpCircle } from "lucide-react";
import type { DetectedEntity, EntityType } from "../../engine/types/entities";
import { ENTITY_METADATA } from "../../utils/constants";
import { Badge } from "../common/Badge";

interface DetectionResultCardProps {
  entity: DetectedEntity;
  index: number;
  onExplainRule?: (type: EntityType) => void;
}

export function DetectionResultCard({
  entity,
  index,
  onExplainRule,
}: DetectionResultCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const meta = ENTITY_METADATA[entity.type];

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 6, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.18,
        delay: Math.min(index * 0.025, 0.25),
        ease: [0.22, 1, 0.36, 1],
      }}
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 shadow-2xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
          >
            {meta.type}
          </span>
          <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
            #{entity.occurrence}
          </span>
          <Badge variant="success">
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            {entity.type === "CREDIT_CARD" ? "Luhn Valid" : "Valid Format"}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            [{entity.start}..{entity.end}]
          </span>
          {onExplainRule && (
            <button
              type="button"
              onClick={() => onExplainRule(entity.type)}
              aria-label={`Explain ${meta.label} detection rule`}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950/60 cursor-pointer"
            >
              <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Why?</span>
            </button>
          )}
        </div>
      </div>

      <p className="mt-2 font-mono text-xs text-slate-800 dark:text-slate-200 break-all bg-slate-50 dark:bg-slate-950 rounded-lg px-2.5 py-1.5 border border-slate-200 dark:border-slate-800">
        {entity.value}
      </p>
    </motion.div>
  );
}
