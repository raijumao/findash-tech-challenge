"use client";

import type { PerformanceMetric, TimeseriesPoint } from "@/lib/api/types";
import { formatIndexed } from "@/lib/performance/chart-utils";
import { formatCurrency, formatPercent } from "@/lib/finance/format";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";

export const METRIC_OPTIONS: {
  id: PerformanceMetric;
  label: string;
  format: (value: number) => string;
}[] = [
  { id: "value", label: "Value", format: (value) => formatCurrency(value) },
  {
    id: "timeWeightedReturn",
    label: "TWR",
    format: (value) => formatPercent(value),
  },
  {
    id: "moneyWeightedReturn",
    label: "MWR",
    format: (value) => formatPercent(value),
  },
  { id: "return", label: "Return", format: (value) => formatCurrency(value) },
  {
    id: "adjustedBenchmarkTimeWeightedReturn",
    label: "Benchmark",
    format: (value) => formatPercent(value),
  },
  {
    id: "indexed",
    label: "Indexed",
    format: (value) => formatIndexed(value),
  },
];

export function MetricTabs({
  selected,
  onChange,
}: {
  selected: PerformanceMetric;
  onChange: (metric: PerformanceMetric) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {METRIC_OPTIONS.map((option) => (
        <Button
          key={option.id}
          onClick={() => onChange(option.id)}
          className={cn(
            "rounded-full px-4 py-2 text-sm font-semibold transition-colors",
            selected === option.id
              ? "bg-secondary text-secondary-foreground shadow-card"
              : "bg-muted text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

export function StatCards({
  points,
}: {
  points: TimeseriesPoint[];
}) {
  if (points.length === 0) return null;

  const latest = points.at(-1)!;
  const first = points[0];
  const periodReturn = latest.value - first.value;
  const best = points.reduce((max, point) => (point.return > max.return ? point : max), points[0]);
  const worst = points.reduce((min, point) => (point.return < min.return ? point : min), points[0]);

  const cards: {
    label: string;
    value: string;
    tone?: "positive" | "negative";
  }[] = [
    { label: "Current value", value: formatCurrency(latest.value) },
    {
      label: "Period change",
      value: formatCurrency(periodReturn),
      tone: periodReturn >= 0 ? "positive" : "negative",
    },
    { label: "Best day", value: formatCurrency(best.return), tone: "positive" },
    { label: "Worst day", value: formatCurrency(worst.return), tone: "negative" },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl bg-card px-4 py-3 shadow-card ring-1 ring-border"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {card.label}
          </p>
          <p
            className={cn(
              "mt-1 text-2xl font-extrabold",
              card.tone === "positive" && "text-emerald-700",
              card.tone === "negative" && "text-red-700",
              !card.tone && "text-foreground",
            )}
          >
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
