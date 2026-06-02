"use client";

import { METRIC_OPTIONS } from "@/components/performance/performance-stats";
import type { PerformanceMetric, TimeseriesPoint } from "@/lib/api/types";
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

export function PerformanceChart({
  data,
  metric,
  showBenchmark,
}: {
  data: TimeseriesPoint[];
  metric: PerformanceMetric;
  showBenchmark: boolean;
}) {
  const formatter = METRIC_OPTIONS.find((item) => item.id === metric)?.format;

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
            labelFormatter={(label) =>
              new Date(`${label}T00:00:00`).toLocaleDateString("en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            }
            formatter={(value, name) => [
              formatter ? formatter(Number(value)) : value,
              name === "primary" ? "Selected metric" : "Benchmark TWR",
            ]}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey={metric}
            name="primary"
            stroke="#f25c54"
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4 }}
          />
          {showBenchmark ? (
            <Line
              type="monotone"
              dataKey="adjustedBenchmarkTimeWeightedReturn"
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
