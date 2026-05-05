"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

export type RevenueChartPoint = { label: string; value: number; month: string };

type Props = {
  data: RevenueChartPoint[];
  formatCurrency: (n: number) => string;
};

export function RevenueBarChart({ data, formatCurrency }: Props) {
  const gradId = React.useId().replace(/:/g, "");
  const t = useTranslations("Dashboard");

  const {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
  } = require("recharts") as {
    ResponsiveContainer: React.ComponentType<Record<string, unknown>>;
    BarChart: React.ComponentType<Record<string, unknown>>;
    Bar: React.ComponentType<Record<string, unknown>>;
    XAxis: React.ComponentType<Record<string, unknown>>;
    YAxis: React.ComponentType<Record<string, unknown>>;
    Tooltip: React.ComponentType<Record<string, unknown>>;
  };

  return (
    <div className="w-full space-y-2">
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <XAxis dataKey="label" tick={{ fill: "var(--muted)", fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip
              formatter={(value: number) => [formatCurrency(value), t("revenueTooltipLabel")]}
              labelFormatter={(_: unknown, payload: Array<{ payload?: RevenueChartPoint }>) => {
                const p = payload?.[0]?.payload;
                return p?.month ?? "";
              }}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid var(--border)",
                background: "var(--card)",
              }}
            />
            <Bar dataKey="value" radius={[10, 10, 4, 4]} fill={`url(#${gradId})`} stroke="transparent" minPointSize={4} />
            <defs>
              <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={1} />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.85} />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-center text-xs text-muted">{t("revenueChartFootnote")}</p>
    </div>
  );
}
