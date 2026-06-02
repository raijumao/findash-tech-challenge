"use client";

import type { Instrument } from "@/lib/api/types";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

async function fetchInstrumentLabels(): Promise<Instrument[]> {
  const params = new URLSearchParams({ limit: "100" });
  const response = await fetch(`/api/instruments?${params.toString()}`);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Failed to load instruments");
  }
  const page = await response.json();
  return page.instruments as Instrument[];
}

/** Lightweight lookup for table labels — one request, no per-row fetching. */
export function useInstrumentLabelMap() {
  const query = useQuery({
    queryKey: ["instruments", "labels"],
    queryFn: fetchInstrumentLabels,
    staleTime: 5 * 60_000,
  });

  const labelMap = useMemo(() => {
    const map = new Map<number, Instrument>();
    for (const instrument of query.data ?? []) {
      map.set(instrument.id, instrument);
    }
    return map;
  }, [query.data]);

  return { labelMap, loading: query.isLoading };
}
