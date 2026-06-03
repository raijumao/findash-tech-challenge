"use client";

import { InstrumentPreview } from "@/components/transactions/instrument-preview";
import { InstrumentSelect } from "@/components/transactions/instrument-select";
import {
  emptyTransactionForm,
  TransactionForm,
  transactionToFormValues,
  type TransactionFormValues,
} from "@/components/transactions/transaction-form";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { useApiAction } from "@/hooks/use-api-action";
import { useTransactionMutations } from "@/hooks/use-transaction-mutation";
import type { Instrument, SaleMethod, Transaction } from "@/lib/api/types";
import {
  transactionFormSchema,
} from "@/lib/validations/transaction";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";

function TransactionDialogForm({
  transaction,
  initialInstrument,
  onClose,
  onCreateSuccess,
}: {
  transaction?: Transaction | null;
  initialInstrument?: Instrument;
  onClose: () => void;
  onCreateSuccess?: () => void;
}) {
  const isEdit = Boolean(transaction);
  const { create, update } = useTransactionMutations();
  const { busy, error, run } = useApiAction();

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(transactionFormSchema),
    defaultValues: transaction
      ? transactionToFormValues(transaction)
      : emptyTransactionForm(),
  });

  const instrumentId = useWatch({
    control: form.control,
    name: "instrument_id",
  });
  const previewInstrumentId = instrumentId > 0 ? instrumentId : null;

  const onSubmit = form.handleSubmit(async (values) => {
    const payload = {
      ...values,
      total_amount: values.price * values.quantity,
      sale_method: (values.transaction_type === "SELL"
        ? values.sale_method || "FIFO"
        : "") as SaleMethod,
    };

    const result = await run(async () => {
      if (isEdit && transaction) {
        await update.mutateAsync({ ...payload, id: transaction.id });
      } else {
        await create.mutateAsync(payload);
        onCreateSuccess?.();
      }
      onClose();
      return true;
    });

    if (!result) return;
  });

  return (
    <Form {...form}>
      <form noValidate onSubmit={onSubmit}>
        <DialogHeader className="text-center sm:text-left">
          <DialogTitle className="text-xl font-extrabold text-foreground">
            {isEdit ? "Edit trade" : "New trade"}
          </DialogTitle>
          <DialogDescription className="font-medium">
            {isEdit
              ? "Update trade details and review the linked instrument."
              : "Record a new buy or sell and preview the instrument."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] py-2">
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="instrument_id"
              render={({ field }) => (
                <FormItem>
                  <InstrumentSelect
                    value={field.value}
                    onChange={field.onChange}
                    initialInstrument={initialInstrument}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <TransactionForm />
          </div>
          <InstrumentPreview
            instrumentId={previewInstrumentId}
            initialInstrument={initialInstrument}
          />
        </div>

        {error ? (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={busy}>
            {busy ? "Saving…" : isEdit ? "Save changes" : "Create transaction"}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export function TransactionDialog({
  open,
  onOpenChange,
  transaction,
  initialInstrument,
  onCreateSuccess,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  transaction?: Transaction | null;
  initialInstrument?: Instrument;
  onCreateSuccess?: () => void;
}) {
  const formKey = transaction?.id ?? "new";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="z-[200] max-h-[90vh] overflow-y-auto rounded-3xl border-2 border-[#e0c9b0] bg-[#fffaf5] p-6 shadow-[0_8px_0_#e0c9b0] sm:max-w-4xl"
        showCloseButton={false}
      >
        {open ? (
          <TransactionDialogForm
            key={formKey}
            transaction={transaction}
            initialInstrument={initialInstrument}
            onClose={() => onOpenChange(false)}
            onCreateSuccess={onCreateSuccess}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
