"use client";

import type { Instrument, PaginatedInstruments } from "@/lib/api/types";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";

const INSTRUMENT_STALE_TIME = 5 * 60_000;
const INSTRUMENT_PAGE_SIZE = 50;
const PICKER_RESULTS_LIMIT = 30;

export async function fetchInstrument(id: number): Promise<Instrument> {
  const response = await fetch(`/api/instrument/${id}`);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Failed to load instrument");
  }
  return response.json() as Promise<Instrument>;
}

async function fetchInstrumentsPage(
  lastKey?: string,
): Promise<PaginatedInstruments> {
  const params = new URLSearchParams({ limit: String(INSTRUMENT_PAGE_SIZE) });
  if (lastKey) params.set("last_evaluated_key", lastKey);
  const response = await fetch(`/api/instruments?${params.toString()}`);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Failed to load instruments");
  }
  return response.json() as Promise<PaginatedInstruments>;
}

function cacheInstruments(
  queryClient: ReturnType<typeof useQueryClient>,
  instruments: Instrument[],
) {
  for (const instrument of instruments) {
    queryClient.setQueryData(instrumentQueryKey(instrument.id), instrument);
  }
}

export function instrumentQueryKey(id: number) {
  return ["instrument", id] as const;
}

export function useInstrument(id: number | null) {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: instrumentQueryKey(id ?? 0),
    queryFn: () => fetchInstrument(id!),
    enabled: id !== null && id > 0,
    staleTime: INSTRUMENT_STALE_TIME,
    placeholderData: () =>
      id && id > 0
        ? queryClient.getQueryData<Instrument>(instrumentQueryKey(id))
        : undefined,
  });
}

export function useInstrumentPicker({
  search,
  enabled,
}: {
  search: string;
  enabled: boolean;
}) {
  const queryClient = useQueryClient();
  const normalizedSearch = search.trim().toLowerCase();

  const query = useInfiniteQuery({
    queryKey: ["instruments", "picker"],
    queryFn: async ({ pageParam }) => {
      const page = await fetchInstrumentsPage(pageParam);
      cacheInstruments(queryClient, page.instruments);
      return page;
    },
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.last_evaluated_key,
    staleTime: INSTRUMENT_STALE_TIME,
    enabled,
    maxPages: 8,
  });

  const loadedInstruments = useMemo(
    () => query.data?.pages.flatMap((page) => page.instruments) ?? [],
    [query.data],
  );

  const instruments = useMemo(() => {
    if (!enabled) return [];

    const filtered = normalizedSearch
      ? loadedInstruments.filter((instrument) => {
          const haystack =
            `${instrument.symbol} ${instrument.name} ${instrument.isin}`.toLowerCase();
          return haystack.includes(normalizedSearch);
        })
      : loadedInstruments;

    return filtered.slice(0, PICKER_RESULTS_LIMIT);
  }, [enabled, loadedInstruments, normalizedSearch]);

  const selectedFromLoaded = (id: number) =>
    loadedInstruments.find((instrument) => instrument.id === id);

  return {
    instruments,
    loading: query.isLoading,
    loadingMore: query.isFetchingNextPage,
    hasMore: Boolean(query.hasNextPage),
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) {
        void query.fetchNextPage();
      }
    },
    selectedFromLoaded,
    error: query.error?.message ?? null,
  };
}
