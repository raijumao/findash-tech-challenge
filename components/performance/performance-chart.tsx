"use client";

import { METRIC_OPTIONS } from "@/components/performance/performance-stats";
import type { PerformanceMetric } from "@/lib/api/types";
import {
  type ChartPoint,
  formatMetricValue,
  getBenchmarkDataKey,
  getPrimaryDataKey,
  shouldShowBenchmarkOverlay,
  TOOLTIP_FIELD_GROUPS,
} from "@/lib/performance/chart-utils";
import {
  Brush,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function formatTick(metric: PerformanceMetric, value: number) {
  const option = METRIC_OPTIONS.find((item) => item.id === metric);
  return option ? option.format(value) : String(value);
}

function getBenchmarkLabel(metric: PerformanceMetric): string {
  if (metric === "indexed") return "Benchmark (indexed)";
  const labels: Partial<Record<PerformanceMetric, string>> = {
    value: "Benchmark value",
    timeWeightedReturn: "Benchmark TWR",
    moneyWeightedReturn: "Benchmark MWR",
    return: "Benchmark return",
  };
  return labels[metric] ?? "Benchmark";
}

function getPrimaryLabel(metric: PerformanceMetric): string {
  if (metric === "indexed") return "Portfolio (indexed)";
  return METRIC_OPTIONS.find((item) => item.id === metric)?.label ?? "Selected metric";
}

function PerformanceTooltip({
  active,
  payload,
  label,
  metric,
  showBenchmark,
}: {
  active?: boolean;
  payload?: { payload: ChartPoint }[];
  label?: string;
  metric: PerformanceMetric;
  showBenchmark: boolean;
}) {
  if (!active || !payload?.length || !label) return null;

  const point = payload[0].payload;
  const primaryKey = getPrimaryDataKey(metric);
  const benchmarkKey = getBenchmarkDataKey(metric);
  const showOverlay = shouldShowBenchmarkOverlay(metric, showBenchmark);

  return (
    <div className="max-h-80 overflow-y-auto rounded-xl border border-border bg-card px-3 py-2 text-xs shadow-card">
      <p className="mb-2 font-semibold text-foreground">
        {new Date(`${label}T00:00:00`).toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}
      </p>

      <div className="space-y-1 border-b border-border pb-2">
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">{getPrimaryLabel(metric)}</span>
          <span className="font-semibold text-[#f25c54]">
            {formatMetricValue(metric, point[primaryKey] as number)}
          </span>
        </div>
        {showOverlay && benchmarkKey ? (
          <div className="flex justify-between gap-4">
            <span className="text-muted-foreground">{getBenchmarkLabel(metric)}</span>
            <span className="font-semibold text-[#d2a679]">
              {formatMetricValue(metric, point[benchmarkKey] as number)}
            </span>
          </div>
        ) : null}
      </div>

      <div className="mt-2 space-y-2">
        {TOOLTIP_FIELD_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-1 font-semibold uppercase tracking-wide text-muted-foreground">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.fields.map((field) => (
                <div key={field.key} className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{field.label}</span>
                  <span className="font-medium text-foreground">
                    {field.format(point[field.key as keyof ChartPoint] as number)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PerformanceChart({
  data,
  metric,
  showBenchmark,
}: {
  data: ChartPoint[];
  metric: PerformanceMetric;
  showBenchmark: boolean;
}) {
  const primaryKey = getPrimaryDataKey(metric);
  const benchmarkKey = getBenchmarkDataKey(metric);
  const showOverlay = shouldShowBenchmarkOverlay(metric, showBenchmark);

  return (
    <div className="h-[420px] w-full rounded-2xl bg-card p-4 shadow-card ring-1 ring-border">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8d5c4" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11 }}
            minTickGap={28}
            tickFormatter={(value) =>
              new Date(`${value}T00:00:00`).toLocaleDateString("en-US", {
                month: "short",
                year: "2-digit",
              })
            }
          />
          <YAxis
            tick={{ fontSize: 11 }}
            tickFormatter={(value) => formatTick(metric, Number(value))}
            width={88}
          />
          <Tooltip
            content={
              <PerformanceTooltip metric={metric} showBenchmark={showBenchmark} />
            }
          />
          <Legend
            formatter={(value) =>
              value === "primary" ? getPrimaryLabel(metric) : getBenchmarkLabel(metric)
            }
          />
          <Line
            type="monotone"
            dataKey={primaryKey}
            name="primary"
            stroke="#f25c54"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          {showOverlay && benchmarkKey ? (
            <Line
              type="monotone"
              dataKey={benchmarkKey}
              name="benchmark"
              stroke="#d2a679"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
            />
          ) : null}
          <Brush
            dataKey="date"
            height={28}
            stroke="#d2a679"
            travellerWidth={10}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
