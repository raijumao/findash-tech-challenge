"use client";

import type { PaginatedTransactions } from "@/lib/api/types";
import { useInfiniteQuery } from "@tanstack/react-query";

const PAGE_SIZE = 20;

async function fetchTransactionsPage(
  lastKey?: string,
): Promise<PaginatedTransactions> {
  const params = new URLSearchParams({ limit: String(PAGE_SIZE) });
  if (lastKey) params.set("last_evaluated_key", lastKey);
  const response = await fetch(`/api/transactions?${params.toString()}`);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Failed to load transactions");
  }
  return response.json();
}

export function useTransactions() {
  const query = useInfiniteQuery({
    queryKey: ["transactions", PAGE_SIZE],
    queryFn: ({ pageParam }) => fetchTransactionsPage(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (lastPage) => lastPage.last_evaluated_key,
    staleTime: 30_000,
  });

  const transactions =
    query.data?.pages.flatMap((page) => page.transactions) ?? [];

  return {
    transactions,
    loading: query.isLoading,
    error: query.error?.message ?? null,
    hasMore: query.hasNextPage,
    loadingMore: query.isFetchingNextPage,
    loadMore: () => query.fetchNextPage(),
    refetch: query.refetch,
  };
}
