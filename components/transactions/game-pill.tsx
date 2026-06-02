"use client";

import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

const pillBase =
  "inline-flex items-center justify-center rounded-full border-2 border-[#5c4033] px-3 py-0.5 text-xs font-extrabold tracking-wide text-white shadow-[0_2px_0_#5c4033]";

const variants = {
  buy: "bg-[#7cb87c]",
  sell: "bg-primary",
  settled: "bg-secondary text-secondary-foreground shadow-[0_2px_0_#8b6914]",
  pending: "bg-accent text-accent-foreground shadow-[0_2px_0_#a67c00]",
} as const;

export function GamePill({
  variant,
  children,
  className,
}: {
  variant: keyof typeof variants;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(pillBase, variants[variant], className)}
      style={{ textShadow: "1px 1px 0 #5c4033" }}
    >
      {children}
    </span>
  );
}
