"use client";

import { PerformanceChart } from "@/components/performance/performance-chart";
import {
  MetricTabs,
  StatCards,
} from "@/components/performance/performance-stats";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { usePerformance } from "@/hooks/use-performance";
import type { PerformanceMetric } from "@/lib/api/types";
import { enrichChartData } from "@/lib/performance/chart-utils";
import { LineChart as LineChartIcon } from "lucide-react";
import { useMemo, useState } from "react";

export function PerformanceView() {
  const { data, isLoading, isError, error, refetch } = usePerformance();
  const [metric, setMetric] = useState<PerformanceMetric>("value");
  const [showBenchmark, setShowBenchmark] = useState(true);

  const points = useMemo(() => data?.ts ?? [], [data]);
  const chartData = useMemo(() => enrichChartData(points), [points]);
  const canToggleBenchmark =
    metric !== "adjustedBenchmarkTimeWeightedReturn" && metric !== "indexed";

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-20 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-[420px] rounded-2xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load performance data</AlertTitle>
        <AlertDescription className="flex items-center justify-between gap-4">
          <span>{error.message}</span>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (points.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl bg-muted/50 py-16 text-center">
        <LineChartIcon className="mb-3 size-10 text-muted-foreground" />
        <p className="text-lg font-semibold">No performance history</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-bold">Character stats</h2>
          <p className="text-sm text-muted-foreground">
            {metric === "indexed"
              ? "Portfolio and benchmark rebased to 100 at the first non-zero value."
              : "Drag the brush below the chart to focus on a date window."}
          </p>
        </div>
        {canToggleBenchmark ? (
          <Button
            variant={showBenchmark ? "secondary" : "outline"}
            size="sm"
            onClick={() => setShowBenchmark((value) => !value)}
          >
            {showBenchmark ? "Hide benchmark" : "Show benchmark"}
          </Button>
        ) : null}
      </div>

      <StatCards points={points} />
      <MetricTabs selected={metric} onChange={setMetric} />
      <PerformanceChart
        data={chartData}
        metric={metric}
        showBenchmark={showBenchmark}
      />
    </div>
  );
}
