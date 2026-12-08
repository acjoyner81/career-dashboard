"use client";

import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { LearningSourceGroup } from "@/lib/data";

interface LearningSourceChartProps {
  groups: LearningSourceGroup[];
}

const COLORS = ["#10b981", "#6366f1", "#f59e0b", "#ec4899", "#06b6d4"];

export function LearningSourceChart({ groups }: LearningSourceChartProps) {
  const chartData = groups.map((g) => ({
    name: g.source,
    notes: g.noteCount,
    words: g.totalWords,
  }));

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-white">
          Tracked Notes &amp; Words by Source
        </h2>
        <p className="text-sm text-slate-400">
          Distribution across <code className="text-slate-300">data/learning.json</code>
        </p>
      </div>

      {chartData.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
          No learning data available.
        </p>
      ) : (
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="notes"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={64}
                outerRadius={104}
                paddingAngle={4}
              >
                {chartData.map((entry, index) => (
                  <Cell
                    key={entry.name}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value, _name, item) => [
                  `${value} notes (${(item.payload as { words: number }).words.toLocaleString()} words)`,
                  (item.payload as { name: string }).name,
                ]}
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  borderRadius: "0.75rem",
                  color: "#f8fafc",
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
