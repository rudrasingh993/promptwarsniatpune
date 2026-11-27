import { useEffect, useState } from "react";
import { Sparkles, BookOpen, ShieldCheck, AlertTriangle } from "lucide-react";
import type { EntityType, RedactionMode } from "../../engine/types/entities";
import type { GeminiExplanation, GeminiLocale } from "../../schemas/gemini.schema";
import { ALL_ENTITY_TYPES, ENTITY_METADATA, REDACTION_MODE_INFO } from "../../utils/constants";
import { checkGeminiAvailability, fetchRuleExplanation } from "../../services/geminiService";
import { getLocalFallbackExplanation } from "../../data/ruleExplanations";
import { useWorkspace } from "../../context/workspaceStore";
import { Button } from "../common/Button";
import { Dropdown } from "../common/Dropdown";
import { Badge } from "../common/Badge";
import { Card } from "../common/Card";

interface RuleExplanationProps {
  initialEntityType?: EntityType;
}

export function RuleExplanation({ initialEntityType = "CREDIT_CARD" }: RuleExplanationProps) {
  const { settings } = useWorkspace();
  const [entityType, setEntityType] = useState<EntityType>(initialEntityType);
  const [redactionMode, setRedactionMode] = useState<RedactionMode>(settings.mode);
  const [locale, setLocale] = useState<GeminiLocale>("en");
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<"GEMINI" | "LOCAL_FALLBACK">("LOCAL_FALLBACK");
  const [explanation, setExplanation] = useState<GeminiExplanation>(() =>
    getLocalFallbackExplanation(initialEntityType, settings.mode, "en")
  );

  useEffect(() => {
    void checkGeminiAvailability();
  }, []);

  const handleExplain = async () => {
    setLoading(true);
    try {
      const result = await fetchRuleExplanation(
        {
          task: "explain_rule",
          entityType,
          redactionMode,
          locale,
        },
        settings.retainLocalHistory
      );
      setExplanation(result.explanation);
      setSource(result.source);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card padding="md" className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Detection & Redaction Rule Explainer
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Sends only generic category metadata (never document text). Falls back to bundled rules
            offline.
          </p>
        </div>

        <Badge variant={source === "GEMINI" ? "info" : "neutral"}>
          {source === "GEMINI" ? "Gemini Response" : "Local Bundled Rule"}
        </Badge>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <Dropdown
          label="Entity Category"
          value={entityType}
          onChange={(val) => {
            setEntityType(val);
            setExplanation(getLocalFallbackExplanation(val, redactionMode, locale));
            setSource("LOCAL_FALLBACK");
          }}
          options={ALL_ENTITY_TYPES.map((t) => ({
            value: t,
            label: ENTITY_METADATA[t].label,
          }))}
        />
        <Dropdown
          label="Redaction Mode"
          value={redactionMode}
          onChange={(val) => {
            setRedactionMode(val);
            setExplanation(getLocalFallbackExplanation(entityType, val, locale));
            setSource("LOCAL_FALLBACK");
          }}
          options={(["FULL", "PARTIAL", "PSEUDONYMIZATION"] as RedactionMode[]).map((m) => ({
            value: m,
            label: REDACTION_MODE_INFO[m].label,
          }))}
        />
        <Dropdown
          label="Language"
          value={locale}
          onChange={(val) => {
            setLocale(val);
            setExplanation(getLocalFallbackExplanation(entityType, redactionMode, val));
            setSource("LOCAL_FALLBACK");
          }}
          options={[
            { value: "en", label: "English (en)" },
            { value: "hi", label: "Hindi (hi)" },
          ]}
        />
      </div>

      <div className="flex items-center justify-between gap-2">
        <code className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
          Payload:{" "}
          {`{ task: "explain_rule", entityType: "${entityType}", redactionMode: "${redactionMode}", locale: "${locale}" }`}
        </code>
        <Button
          size="sm"
          isLoading={loading}
          leftIcon={<BookOpen className="h-3.5 w-3.5" />}
          onClick={() => void handleExplain()}
        >
          Explain Rule
        </Button>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950 p-4 space-y-3 text-xs">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">{explanation.title}</h4>
        <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
          {explanation.explanation}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
            <p className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              Detection Method
            </p>
            <p className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed">
              {explanation.detectionMethod}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
            <p className="font-semibold text-slate-900 dark:text-slate-100">
              Privacy Recommendation
            </p>
            <p className="mt-1 text-slate-600 dark:text-slate-400 leading-relaxed">
              {explanation.privacyRecommendation}
            </p>
          </div>
        </div>

        <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-amber-900 dark:text-amber-200">
          <p className="font-semibold flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
            Limitations & Scope
          </p>
          <p className="mt-1 leading-relaxed">{explanation.limitations}</p>
        </div>
      </div>
    </Card>
  );
}
