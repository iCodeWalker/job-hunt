"use client";

import { Area, Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { ChartKind, ChartPoint } from "@/lib/dashboard-analytics";

const ticks = { fill: "var(--color-text-muted)", fontSize: 12 };
const axis = { axisLine: false, tickLine: false, tick: ticks };

export function AnalyticsChart({ kind, points }: { kind: ChartKind; points: ChartPoint[] }): React.JSX.Element {
  const research = kind === "research";
  const line = kind === "jobs";
  const name = research ? "Companies researched" : "Jobs";
  return (
    <div className="h-[278px] min-w-0 text-xs">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <ComposedChart data={points} margin={{ top: 8, right: line ? 22 : 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="jobs-area" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="var(--color-accent)" stopOpacity={0.2} />
              <stop offset="1" stopColor="var(--color-accent)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 3" />
          <XAxis {...axis} dataKey="label" tickMargin={10} minTickGap={4} interval="preserveStartEnd" />
          <YAxis {...axis} allowDecimals={false} width={40} tickMargin={8} />
          <Tooltip cursor={{ fill: "var(--color-surface-muted)", stroke: "var(--color-border)" }}
            contentStyle={{ background: "var(--color-surface)", borderColor: "var(--color-border)", borderRadius: 8 }}
            labelFormatter={label => points.find(point => point.label === label)?.detail ?? label} />
          {line ? (
            <Area type="monotone" name={name} dataKey="count" stroke="var(--color-accent)" strokeWidth={3}
              fill="url(#jobs-area)" fillOpacity={1} isAnimationActive={false} />
          ) : (
            <Bar name={name} dataKey="count" maxBarSize={research ? 40 : 32} radius={[4, 4, 0, 0]}
              fill={research ? "var(--color-info)" : "var(--color-success)"} isAnimationActive={false} />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
