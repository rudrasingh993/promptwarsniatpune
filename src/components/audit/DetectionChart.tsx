import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import type { DetectionStats } from "../../engine/types/entities";
import { ALL_ENTITY_TYPES, ENTITY_METADATA } from "../../utils/constants";

export function DetectionChart({ stats }: { stats: DetectionStats | null }) {
  if (!stats || stats.totalOccurrences === 0) {
    return (
      <div className="h-48 flex items-center justify-center rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-400">
        No detected entities to chart yet.
      </div>
    );
  }

  // Strictly aggregate category counts — zero raw PII values
  const data = ALL_ENTITY_TYPES.map((type) => ({
    category: ENTITY_METADATA[type].shortLabel,
    occurrences: stats.countsByCategory[type],
    unique: stats.uniqueByCategory[type],
    color: ENTITY_METADATA[type].chartColor,
  }));

  return (
    <div className="h-52 w-full" aria-label="PII detection category distribution chart">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 12, left: -16, bottom: 4 }}>
          <XAxis
            dataKey="category"
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: "#64748B" }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#101B32",
              border: "1px solid #334155",
              borderRadius: "8px",
              color: "#F8FAFC",
              fontSize: "12px",
            }}
            formatter={(value: number, name: string) => [
              value,
              name === "occurrences" ? "Occurrences" : "Unique",
            ]}
          />
          <Bar dataKey="occurrences" radius={[6, 6, 0, 0]}>
            {data.map((entry) => (
              <Cell key={entry.category} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
