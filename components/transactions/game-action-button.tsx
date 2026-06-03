"use client";

import { cn } from "@/lib/utils";
import Image from "next/image";

export function GameDeleteButton({
  onClick,
  disabled,
  className,
}: {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label="Delete transaction"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "cursor-pointer relative size-10 shrink-0 transition-transform hover:scale-105 active:scale-95 disabled:opacity-50",
        className,
      )}
    >
      <Image
        src="/game/btn-close.png"
        alt=""
        width={40}
        height={40}
        className="size-10 object-contain"
      />
    </button>
  );
}

export function GameEditButton({
  onClick,
  disabled,
  className,
}: {
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label="Edit transaction"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "cursor-pointer flex size-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#5c4033] bg-secondary shadow-[0_3px_0_#8b6914] transition-transform hover:scale-105 active:translate-y-px active:shadow-[0_1px_0_#8b6914] disabled:opacity-50",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-5 text-[#5c4033]"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="M12 20h9" />
        <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    </button>
  );
}
