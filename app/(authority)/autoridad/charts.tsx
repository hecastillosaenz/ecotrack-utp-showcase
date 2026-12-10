"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { durationLabel } from "@/lib/domain/format";

const GREEN = "var(--color-primary)";
const MUTED = "var(--color-text-muted)";
const GRID = "var(--color-border)";
const tick = { fill: MUTED, fontSize: 12 };

export function TrendChart({ data }: { data: { label: string; actual: number; anterior: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis dataKey="label" tick={tick} stroke={GRID} />
        <YAxis allowDecimals={false} tick={tick} stroke={GRID} />
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line name="Período actual" dataKey="actual" stroke={GREEN} strokeWidth={2} dot={{ r: 4 }} isAnimationActive={false} />
        <Line name="Período anterior" dataKey="anterior" stroke={MUTED} strokeWidth={2} strokeDasharray="5 4" dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export type BarRow = { name: string; total: number; medianHours?: number | null };

export function Bars({ data, labelWidth }: { data: BarRow[]; labelWidth: number }) {
  return (
    <ResponsiveContainer width="100%" height={data.length * 40 + 16}>
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 32, left: 0, bottom: 0 }}>
        <XAxis type="number" hide allowDecimals={false} />
        <YAxis type="category" dataKey="name" width={labelWidth} tick={tick} axisLine={false} tickLine={false} />
        <Tooltip
          cursor={{ fill: "var(--color-bg)" }}
          formatter={(value, _name, item) => {
            const median = (item.payload as BarRow).medianHours;
            const extra = median === undefined ? "" : ` · mediana de resolución ${durationLabel(median)}`;
            return [`${value}${extra}`, "Incidencias"];
          }}
        />
        <Bar dataKey="total" fill={GREEN} barSize={18} radius={[0, 4, 4, 0]} isAnimationActive={false}>
          <LabelList dataKey="total" position="right" fill="var(--color-text)" fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
