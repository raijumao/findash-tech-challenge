import type { PerformanceMetric, TimeseriesPoint } from "@/lib/api/types";
import { formatCurrency, formatPercent } from "@/lib/finance/format";

export type ChartPoint = TimeseriesPoint & {
  indexedPortfolio: number;
  indexedBenchmark: number;
};

const BENCHMARK_KEY_BY_METRIC: Record<
  Exclude<PerformanceMetric, "indexed" | "adjustedBenchmarkTimeWeightedReturn">,
  keyof TimeseriesPoint
> = {
  value: "adjustedBenchmarkValue",
  timeWeightedReturn: "adjustedBenchmarkTimeWeightedReturn",
  moneyWeightedReturn: "adjustedBenchmarkMoneyWeightedReturn",
  return: "adjustedBenchmarkReturn",
};

export function getPrimaryDataKey(metric: PerformanceMetric): keyof ChartPoint {
  return metric === "indexed" ? "indexedPortfolio" : metric;
}

export function getBenchmarkDataKey(
  metric: PerformanceMetric,
): keyof ChartPoint | null {
  if (metric === "indexed") return "indexedBenchmark";
  if (metric === "adjustedBenchmarkTimeWeightedReturn") return null;
  return BENCHMARK_KEY_BY_METRIC[metric];
}

export function shouldShowBenchmarkOverlay(
  metric: PerformanceMetric,
  showBenchmark: boolean,
): boolean {
  if (metric === "adjustedBenchmarkTimeWeightedReturn") return false;
  if (metric === "indexed") return true;
  return showBenchmark;
}

function findNonZeroBase(
  points: TimeseriesPoint[],
  field: keyof TimeseriesPoint,
): number {
  for (const point of points) {
    const value = point[field] as number;
    if (value !== 0) return value;
  }
  return 1;
}

export function enrichChartData(points: TimeseriesPoint[]): ChartPoint[] {
  if (points.length === 0) return [];

  const baseValue = findNonZeroBase(points, "value");
  const baseBenchmark = findNonZeroBase(points, "adjustedBenchmarkValue");

  return points.map((point) => ({
    ...point,
    indexedPortfolio: (point.value / baseValue) * 100,
    indexedBenchmark: (point.adjustedBenchmarkValue / baseBenchmark) * 100,
  }));
}

export function formatIndexed(value: number): string {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatMetricValue(
  metric: PerformanceMetric,
  value: number,
): string {
  switch (metric) {
    case "value":
    case "return":
      return formatCurrency(value);
    case "timeWeightedReturn":
    case "moneyWeightedReturn":
    case "adjustedBenchmarkTimeWeightedReturn":
      return formatPercent(value);
    case "indexed":
      return formatIndexed(value);
  }
}

export const TOOLTIP_FIELD_GROUPS: {
  label: string;
  fields: {
    key: keyof TimeseriesPoint | "indexedPortfolio" | "indexedBenchmark";
    label: string;
    format: (value: number) => string;
  }[];
}[] = [
  {
    label: "Portfolio",
    fields: [
      { key: "value", label: "Value", format: formatCurrency },
      { key: "performanceValue", label: "Performance value", format: formatCurrency },
      { key: "exposure", label: "Exposure", format: formatCurrency },
      { key: "openValue", label: "Open value", format: formatCurrency },
      { key: "timeWeightedReturn", label: "TWR", format: formatPercent },
      { key: "moneyWeightedReturn", label: "MWR", format: formatPercent },
      { key: "return", label: "Return", format: formatCurrency },
    ],
  },
  {
    label: "Benchmark",
    fields: [
      { key: "adjustedBenchmarkValue", label: "Value", format: formatCurrency },
      {
        key: "adjustedBenchmarkPerformanceValue",
        label: "Performance value",
        format: formatCurrency,
      },
      {
        key: "adjustedBenchmarkTimeWeightedReturn",
        label: "TWR",
        format: formatPercent,
      },
      {
        key: "adjustedBenchmarkMoneyWeightedReturn",
        label: "MWR",
        format: formatPercent,
      },
      { key: "adjustedBenchmarkReturn", label: "Return", format: formatCurrency },
    ],
  },
  {
    label: "Indexed",
    fields: [
      { key: "indexedPortfolio", label: "Portfolio", format: formatIndexed },
      { key: "indexedBenchmark", label: "Benchmark", format: formatIndexed },
    ],
  },
  {
    label: "Capital base",
    fields: [
      { key: "averageCapitalBase", label: "Average capital base", format: formatCurrency },
      {
        key: "averageCapitalBaseInternalRateOfReturn",
        label: "ACB IRR",
        format: formatPercent,
      },
      {
        key: "benchmarkAverageCapitalBaseInternalRateOfReturn",
        label: "Benchmark ACB IRR",
        format: formatPercent,
      },
    ],
  },
];
