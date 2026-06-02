"use client";

import type { AssetNode } from "@/lib/api/types";
import { useQuery } from "@tanstack/react-query";

export function useHoldings() {
  return useQuery({
    queryKey: ["assetalloc"],
    queryFn: async () => {
      const response = await fetch("/api/assetalloc");
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error ?? "Failed to load holdings");
      }
      return response.json() as Promise<AssetNode[]>;
    },
    staleTime: 5 * 60_000,
  });
}
