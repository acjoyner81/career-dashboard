"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { GapEntry } from "@/lib/data";

interface SkillGapsChartProps {
  gaps: GapEntry[];
}

export function SkillGapsChart({ gaps }: SkillGapsChartProps) {
  const chartData = gaps.slice(0, 12);

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-white">
          Job vs. Note Mentions
        </h2>
        <p className="text-sm text-slate-400">
          Horizontal comparison from <code className="text-slate-300">data/gaps.json</code>
        </p>
      </div>

      {chartData.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-800 p-6 text-center text-sm text-slate-400">
          No gap data available in <code className="text-slate-300">data/gaps.json</code>.
        </p>
      ) : (
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 8, right: 20, left: 24, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" stroke="#94a3b8" fontSize={12} />
              <YAxis
                type="category"
                dataKey="skill"
                stroke="#cbd5e1"
                fontSize={12}
                width={90}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#0f172a",
                  borderColor: "#334155",
                  borderRadius: "0.75rem",
                  color: "#f8fafc",
                }}
              />
              <Legend />
              <Bar
                dataKey="job_mentions"
                name="Job Mentions"
                fill="#6366f1"
                radius={[0, 4, 4, 0]}
              />
              <Bar
                dataKey="note_mentions"
                name="Note Mentions"
                fill="#10b981"
                radius={[0, 4, 4, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
