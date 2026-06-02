import type { Transaction } from "@/lib/api/types";
import { z } from "zod";

const transactionStatusSchema = z.enum(["SETTLED", "PENDING"] as const);
const transactionTypeSchema = z.enum(["BUY", "SELL"] as const);
const saleMethodSchema = z.enum(["FIFO", "LIFO", ""] as const);

export const transactionFormSchema = z
  .object({
    portfolio_id: z
      .number()
      .int("Portfolio ID must be a whole number")
      .positive("Portfolio ID is required"),
    instrument_id: z.number().int().positive("Select an instrument"),
    status: transactionStatusSchema,
    transaction_type: transactionTypeSchema,
    quantity: z.number().positive("Quantity must be greater than zero"),
    price: z.number().nonnegative("Price cannot be negative"),
    transaction_costs: z
      .number()
      .nonnegative("Transaction costs cannot be negative"),
    trade_date: z.string().min(1, "Trade date is required"),
    settlement_date: z.string().min(1, "Settlement date is required"),
    fx_rate: z.string().trim().min(1, "FX rate is required"),
    sale_method: saleMethodSchema,
    comments: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.transaction_type === "SELL" && data.sale_method === "") {
      ctx.addIssue({
        code: "custom",
        message: "Sale method is required for sell trades",
        path: ["sale_method"],
      });
    }
  });

export type TransactionFormValues = z.infer<typeof transactionFormSchema>;

/** Normalizes API/datetime strings to `YYYY-MM-DD` for `<input type="date">`. */
export function toDateInputValue(value: string): string {
  if (!value.trim()) return "";

  const isoDate = value.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoDate) return isoDate[1];

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return "";

  const year = parsed.getFullYear();
  const month = String(parsed.getMonth() + 1).padStart(2, "0");
  const day = String(parsed.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const emptyTransactionForm = (): TransactionFormValues => ({
  portfolio_id: 51698,
  instrument_id: 0,
  status: "SETTLED",
  transaction_type: "BUY",
  quantity: 0,
  price: 0,
  transaction_costs: 0,
  trade_date: new Date().toISOString().slice(0, 10),
  settlement_date: new Date().toISOString().slice(0, 10),
  fx_rate: "1",
  sale_method: "",
  comments: "",
});

export function transactionToFormValues(
  transaction: Transaction,
): TransactionFormValues {
  return {
    portfolio_id: transaction.portfolio_id,
    instrument_id: transaction.instrument_id,
    status: transaction.status,
    transaction_type: transaction.transaction_type,
    quantity: transaction.quantity,
    price: transaction.price,
    transaction_costs: transaction.transaction_costs,
    trade_date: toDateInputValue(transaction.trade_date),
    settlement_date: toDateInputValue(transaction.settlement_date),
    fx_rate: transaction.fx_rate,
    sale_method: transaction.sale_method,
    comments: transaction.comments,
  };
}
