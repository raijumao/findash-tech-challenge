"use client";

import type {
  Transaction,
  TransactionInput,
  TransactionUpdateInput,
} from "@/lib/api/types";
import { useMutation, useQueryClient } from "@tanstack/react-query";

async function parseError(response: Response) {
  const body = await response.json().catch(() => ({}));
  throw new Error(body.error ?? "Request failed");
}

export function useTransactionMutations() {
  const queryClient = useQueryClient();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["transactions"] });
    queryClient.invalidateQueries({ queryKey: ["assetalloc"] });
    queryClient.invalidateQueries({ queryKey: ["timeseries"] });
    queryClient.invalidateQueries({ queryKey: ["portfolio-kpi"] });
  };

  const create = useMutation({
    mutationFn: async (input: TransactionInput) => {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!response.ok) await parseError(response);
      return response.json() as Promise<Transaction>;
    },
    onSuccess: invalidate,
  });

  const update = useMutation({
    mutationFn: async (input: TransactionUpdateInput) => {
      const response = await fetch("/api/transaction", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (!response.ok) await parseError(response);
      return response.json() as Promise<Transaction>;
    },
    onSuccess: invalidate,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/transaction/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) await parseError(response);
    },
    onSuccess: invalidate,
  });

  return { create, update, remove };
}
