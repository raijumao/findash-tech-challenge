"use client";

import { usePortfolioKpi } from "@/hooks/use-performance";
import { formatCurrency, formatPercent } from "@/lib/finance/format";
import { Coins, TrendingUp } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function KpiChips() {
  const { data, isLoading, isError } = usePortfolioKpi();

  if (isLoading) {
    return (
      <div className="flex gap-2">
        <Skeleton className="h-9 w-28 rounded-full" />
        <Skeleton className="h-9 w-24 rounded-full" />
      </div>
    );
  }

  if (isError || !data) return null;

  const returnPositive = data.timeWeightedReturn >= 0;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex items-center gap-1.5 rounded-full bg-accent/20 px-3 py-1.5 text-sm font-semibold text-foreground">
        <Coins className="size-4 text-accent" />
        {formatCurrency(data.value)}
      </div>
      <div
        className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ${
          returnPositive
            ? "bg-emerald-100 text-emerald-800"
            : "bg-red-100 text-red-800"
        }`}
      >
        <TrendingUp className="size-4" />
        {formatPercent(data.timeWeightedReturn)}
      </div>
    </div>
  );
}
