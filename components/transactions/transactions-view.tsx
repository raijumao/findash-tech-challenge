"use client";

import { DeleteConfirmDialog } from "@/components/transactions/delete-confirm-dialog";
import { TransactionCard } from "@/components/transactions/transaction-card";
import { TransactionDialog } from "@/components/transactions/transaction-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useInstrumentLabelMap } from "@/hooks/use-instrument-label-map";
import { useTransactions } from "@/hooks/use-transactions";
import type { Transaction } from "@/lib/api/types";
import { Plus, ScrollText } from "lucide-react";
import { useCallback, useState } from "react";

export function TransactionsView() {
  const {
    transactions,
    loading,
    error,
    hasMore,
    loadingMore,
    loadMore,
    refetch,
  } = useTransactions();
  const { labelMap } = useInstrumentLabelMap();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [createSuccessOpen, setCreateSuccessOpen] = useState(false);
  const [selected, setSelected] = useState<Transaction | null>(null);

  const openCreate = useCallback(() => {
    setSelected(null);
    setDialogOpen(true);
  }, []);

  const openEdit = useCallback((transaction: Transaction) => {
    setSelected(transaction);
    setDialogOpen(true);
  }, []);

  const openDelete = useCallback((transaction: Transaction) => {
    setSelected(transaction);
    setDeleteOpen(true);
  }, []);

  const handleDialogOpenChange = useCallback((open: boolean) => {
    setDialogOpen(open);
    if (!open) setSelected(null);
  }, []);

  const handleDeleteOpenChange = useCallback((open: boolean) => {
    setDeleteOpen(open);
    if (!open) setSelected(null);
  }, []);

  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-28 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load transactions</AlertTitle>
        <AlertDescription className="flex items-center justify-between gap-4">
          <span>{error}</span>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight text-foreground">
            Activity log
          </h2>
          <p className="text-sm font-medium text-muted-foreground">
            {transactions.length} trades in your inventory ledger
          </p>
        </div>
        <Button
          className="rounded-full border-2 border-[#c94a42] bg-primary px-5 font-extrabold shadow-[0_4px_0_#c94a42] hover:bg-primary/90 active:translate-y-px active:shadow-[0_2px_0_#c94a42]"
          onClick={openCreate}
        >
          <Plus className="size-4" />
          New transaction
        </Button>
      </div>

      {transactions.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e0c9b0] bg-muted/50 py-16 text-center">
          <ScrollText className="mb-3 size-10 text-muted-foreground" />
          <p className="text-lg font-extrabold">No transactions yet</p>
          <p className="text-sm text-muted-foreground">
            Create your first trade to get started.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {transactions.map((transaction) => (
            <li key={transaction.id}>
              <TransactionCard
                transaction={transaction}
                instrument={labelMap.get(transaction.instrument_id)}
                onEdit={() => openEdit(transaction)}
                onDelete={() => openDelete(transaction)}
              />
            </li>
          ))}
        </ul>
      )}

      {hasMore ? (
        <div className="flex justify-center">
          <Button
            variant="outline"
            className="rounded-full border-2 border-secondary bg-card font-bold shadow-[0_3px_0_var(--secondary)]"
            onClick={() => loadMore()}
            disabled={loadingMore}
          >
            {loadingMore ? "Loading…" : "Load more"}
          </Button>
        </div>
      ) : null}

      <TransactionDialog
        open={dialogOpen}
        onOpenChange={handleDialogOpenChange}
        transaction={selected}
        initialInstrument={
          selected ? labelMap.get(selected.instrument_id) : undefined
        }
        onCreateSuccess={() => setCreateSuccessOpen(true)}
      />
      <DeleteConfirmDialog
        open={deleteOpen}
        onOpenChange={handleDeleteOpenChange}
        transaction={selected}
      />
      <Dialog open={createSuccessOpen} onOpenChange={setCreateSuccessOpen}>
        <DialogContent className="z-[200] rounded-3xl border-2 border-[#e0c9b0] bg-[#fffaf5] shadow-[0_8px_0_#e0c9b0] sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-extrabold">
              Transaction saved
            </DialogTitle>
            <DialogDescription>
              Your new transaction has been successfully created.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button onClick={() => setCreateSuccessOpen(false)}>OK</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
