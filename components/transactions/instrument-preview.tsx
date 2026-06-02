"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useInstrument } from "@/hooks/use-instruments";
import type { Instrument } from "@/lib/api/types";
import { formatCurrency } from "@/lib/finance/format";
import { memo } from "react";

function InstrumentPreviewInner({
  instrumentId,
  initialInstrument,
}: {
  instrumentId: number | null;
  initialInstrument?: Instrument;
}) {
  const shouldFetch =
    instrumentId !== null &&
    instrumentId > 0 &&
    (!initialInstrument || initialInstrument.id !== instrumentId);

  const { data, isLoading, isError, isFetching } = useInstrument(
    shouldFetch ? instrumentId : null,
  );
  const instrument =
    instrumentId && initialInstrument?.id === instrumentId
      ? initialInstrument
      : data;
  const showLoading = shouldFetch && isLoading && !instrument;

  if (!instrumentId) {
    return (
      <Card className="h-full rounded-2xl bg-muted/40 ring-1 ring-border">
        <CardContent className="flex h-full min-h-48 items-center justify-center p-6 text-sm text-muted-foreground">
          Select an instrument to preview details
        </CardContent>
      </Card>
    );
  }

  if (showLoading) {
    return <Skeleton className="min-h-48 rounded-2xl" />;
  }

  if (isError || !instrument) {
    return (
      <Card className="rounded-2xl bg-muted/40 ring-1 ring-border">
        <CardContent className="p-6 text-sm text-destructive">
          Could not load instrument details
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="rounded-2xl bg-secondary/10 ring-1 ring-secondary/30">
      <CardHeader>
        <CardTitle className="text-base font-bold">{instrument.name}</CardTitle>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">{instrument.symbol}</Badge>
          <Badge variant="outline">{instrument.country}</Badge>
          {isFetching ? (
            <Badge variant="outline" className="text-muted-foreground">
              Updating…
            </Badge>
          ) : null}
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">ISIN</span>
          <span className="font-medium">{instrument.isin || "—"}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Industry</span>
          <span className="font-medium">{instrument.industry || "—"}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Region</span>
          <span className="font-medium">{instrument.region || "—"}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Handle</span>
          <span className="font-medium">{instrument.handle}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-muted-foreground">Base price</span>
          <span className="font-medium">
            {formatCurrency(instrument.base_price, true)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export const InstrumentPreview = memo(InstrumentPreviewInner);
