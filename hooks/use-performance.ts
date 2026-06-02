"use client";

import type { TimeseriesResponse } from "@/lib/api/types";
import { useQuery } from "@tanstack/react-query";

export function usePerformance() {
  return useQuery({
    queryKey: ["timeseries"],
    queryFn: async () => {
      const response = await fetch("/api/timeseries");
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to load performance data");
      }
      return response.json() as Promise<TimeseriesResponse>;
    },
    staleTime: 5 * 60_000,
  });
}

export function usePortfolioKpi() {
  return useQuery({
    queryKey: ["portfolio-kpi"],
    queryFn: async () => {
      const response = await fetch("/api/timeseries");
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to load KPI data");
      }
      const data = (await response.json()) as TimeseriesResponse;
      const latest = data.ts.at(-1);
      if (!latest) {
        return { value: 0, timeWeightedReturn: 0 };
      }
      return {
        value: latest.value,
        timeWeightedReturn: latest.timeWeightedReturn,
      };
    },
    staleTime: 5 * 60_000,
  });
}
