"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useApiAction } from "@/hooks/use-api-action";
import { useTransactionMutations } from "@/hooks/use-transaction-mutation";
import type { Transaction } from "@/lib/api/types";

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  transaction,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction: Transaction | null;
}) {
  const { remove } = useTransactionMutations();
  const { busy, error, run } = useApiAction();

  const handleDelete = async () => {
    if (!transaction) return;
    await run(async () => {
      await remove.mutateAsync(transaction.id);
      onOpenChange(false);
      return true;
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="z-[200] rounded-3xl border-2 border-[#e0c9b0] bg-[#fffaf5] shadow-[0_8px_0_#e0c9b0] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold">Delete this trade?</DialogTitle>
          <DialogDescription>
            This will permanently remove the {transaction?.transaction_type} trade on{" "}
            {transaction?.trade_date}.
          </DialogDescription>
        </DialogHeader>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleDelete} disabled={busy}>
            {busy ? "Deleting…" : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
