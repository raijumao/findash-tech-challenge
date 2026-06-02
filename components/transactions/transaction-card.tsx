"use client";

import {
  GameDeleteButton,
  GameEditButton,
} from "@/components/transactions/game-action-button";
import { GamePill } from "@/components/transactions/game-pill";
import type { Instrument, Transaction } from "@/lib/api/types";
import { formatCurrency, formatDate, formatQuantity } from "@/lib/finance/format";
import { cn } from "@/lib/utils";

export function TransactionCard({
  transaction,
  instrument,
  onEdit,
  onDelete,
}: {
  transaction: Transaction;
  instrument?: Instrument;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const isBuy = transaction.transaction_type === "BUY";
  const total =
    transaction.total_amount ?? transaction.quantity * transaction.price;

  return (
    <article
      className={cn(
        "relative overflow-hidden rounded-2xl border-2 border-[#e0c9b0] bg-card p-4 shadow-[0_4px_0_#e0c9b0]",
        "ring-1 ring-white/60",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <GamePill variant={isBuy ? "buy" : "sell"}>
            {transaction.transaction_type}
          </GamePill>
          <GamePill
            variant={transaction.status === "SETTLED" ? "settled" : "pending"}
          >
            {transaction.status}
          </GamePill>
        </div>
        <div className="flex shrink-0 gap-2">
          <GameEditButton onClick={onEdit} />
          <GameDeleteButton onClick={onDelete} />
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
        <div>
          <h3 className="text-base font-extrabold text-foreground">
            {instrument?.name ?? `Instrument #${transaction.instrument_id}`}
          </h3>
          <p className="text-sm font-semibold text-muted-foreground">
            {instrument?.symbol ?? "Unknown symbol"}
          </p>
          <p className="mt-1 text-xs font-medium text-muted-foreground">
            Trade date · {formatDate(transaction.trade_date)}
          </p>
        </div>

        <div className="relative min-w-[140px] justify-self-end">
          <span
            className="inline-flex h-12 w-[160px] items-center justify-end pr-4 text-base font-extrabold text-white"
            style={{
              backgroundImage: "url('/game/coin-tab.png')",
              backgroundRepeat: "no-repeat",
              backgroundSize: "160px 48px",
              backgroundPosition: "right center",
              textShadow: "1px 1px 0 #5c4033",
            }}
          >
            {formatCurrency(total)}
          </span>
            {/* <span className="text-[10px] font-bold text-white/90">
              {formatQuantity(transaction.quantity)} ×{" "}
              {formatCurrency(transaction.price, true)}
            </span> */}
        </div>
      </div>
    </article>
  );
}
