"use client";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { TransactionFormValues } from "@/lib/validations/transaction";
import type { TransactionType } from "@/lib/api/types";
import { useFormContext, useWatch } from "react-hook-form";

export type { TransactionFormValues } from "@/lib/validations/transaction";
export {
  emptyTransactionForm,
  transactionToFormValues,
} from "@/lib/validations/transaction";

const nativeSelectClassName = cn(
  "h-8 w-full rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none focus:outline-none focus-visible:border-accent-blue focus-visible:ring-3 focus-visible:ring-accent-blue/25 dark:bg-input/30",
  "invalid:border-input invalid:ring-0 user-invalid:border-input user-invalid:ring-0",
  "aria-invalid:border-destructive aria-invalid:ring-destructive/20",
  "focus-visible:aria-invalid:border-destructive focus-visible:aria-invalid:ring-destructive/20",
);

export function TransactionForm() {
  const form = useFormContext<TransactionFormValues>();
  const [transactionType, quantity, price] = useWatch({
    control: form.control,
    name: ["transaction_type", "quantity", "price"],
  });
  const isSell = transactionType === "SELL";
  const totalAmount = quantity * price;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField
        control={form.control}
        name="portfolio_id"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Portfolio ID</FormLabel>
            <FormControl>
              <Input
                type="number"
                {...field}
                value={field.value || ""}
                onChange={(event) =>
                  field.onChange(Number(event.target.value) || 0)
                }
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="transaction_type"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Type</FormLabel>
            <FormControl>
              <select
                className={nativeSelectClassName}
                {...field}
                onChange={(event) => {
                  const type = event.target.value as TransactionType;
                  field.onChange(type);
                  if (type === "BUY") {
                    form.setValue("sale_method", "");
                  } else if (!form.getValues("sale_method")) {
                    form.setValue("sale_method", "FIFO");
                  }
                }}
              >
                <option value="BUY">BUY</option>
                <option value="SELL">SELL</option>
              </select>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="status"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Status</FormLabel>
            <FormControl>
              <select className={nativeSelectClassName} {...field}>
                <option value="SETTLED">SETTLED</option>
                <option value="PENDING">PENDING</option>
              </select>
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="quantity"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Quantity</FormLabel>
            <FormControl>
              <Input
                type="number"
                step="any"
                {...field}
                value={field.value || ""}
                onChange={(event) =>
                  field.onChange(Number(event.target.value) || 0)
                }
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="price"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Price</FormLabel>
            <FormControl>
              <Input
                type="number"
                step="any"
                {...field}
                value={field.value || ""}
                onChange={(event) =>
                  field.onChange(Number(event.target.value) || 0)
                }
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormItem>
        <FormLabel>Total amount</FormLabel>
        <FormControl>
          <Input
            type="number"
            step="any"
            value={Number.isFinite(totalAmount) ? totalAmount : 0}
            readOnly
            aria-readonly="true"
          />
        </FormControl>
      </FormItem>

      <FormField
        control={form.control}
        name="transaction_costs"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Transaction costs</FormLabel>
            <FormControl>
              <Input
                type="number"
                step="any"
                {...field}
                value={field.value || ""}
                onChange={(event) =>
                  field.onChange(Number(event.target.value) || 0)
                }
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="fx_rate"
        render={({ field }) => (
          <FormItem>
            <FormLabel>FX rate</FormLabel>
            <FormControl>
              <Input {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="trade_date"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Trade date</FormLabel>
            <FormControl>
              <Input type="date" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="settlement_date"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Settlement date</FormLabel>
            <FormControl>
              <Input type="date" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {isSell ? (
        <FormField
          control={form.control}
          name="sale_method"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Sale method</FormLabel>
              <FormControl>
                <select className={nativeSelectClassName} {...field}>
                  <option value="FIFO">FIFO</option>
                  <option value="LIFO">LIFO</option>
                </select>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ) : null}

      <FormField
        control={form.control}
        name="comments"
        render={({ field }) => (
          <FormItem className="sm:col-span-2">
            <FormLabel>Comments</FormLabel>
            <FormControl>
              <Input {...field} placeholder="Optional notes" />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
