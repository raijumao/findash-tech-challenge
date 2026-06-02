"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useHoldings } from "@/hooks/use-holdings";
import type { AssetNode } from "@/lib/api/types";
import { formatCurrency, formatPercent, formatQuantity } from "@/lib/finance/format";
import { cn } from "@/lib/utils";
import { ChevronDown, Package } from "lucide-react";
import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { createPortal } from "react-dom";

type TooltipPlacement = "top" | "bottom";

function ChildrenTooltip({
  open,
  anchorRef,
  items,
}: {
  open: boolean;
  anchorRef: RefObject<HTMLButtonElement | null>;
  items: AssetNode[];
}) {
  const tooltipRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{
    top: number;
    left: number;
    placement: TooltipPlacement;
  } | null>(null);

  useLayoutEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const anchor = anchorRef.current;
      const tooltip = tooltipRef.current;
      if (!anchor || !tooltip) return;

      const anchorRect = anchor.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();
      const gap = 10;
      const pad = 12;

      const spaceAbove = anchorRect.top - pad;
      const spaceBelow = window.innerHeight - anchorRect.bottom - pad;
      const tooltipHeight = tooltipRect.height || 220;

      const placement: TooltipPlacement =
        spaceBelow >= tooltipHeight + gap ||
        (spaceBelow > spaceAbove && spaceAbove < tooltipHeight + gap)
          ? "bottom"
          : "top";

      const top =
        placement === "top" ? anchorRect.top - gap : anchorRect.bottom + gap;

      const halfWidth = (tooltipRect.width || 256) / 2;
      const idealLeft = anchorRect.left + anchorRect.width / 2;
      const left = Math.max(
        pad + halfWidth,
        Math.min(window.innerWidth - pad - halfWidth, idealLeft),
      );

      setPosition({ top, left, placement });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);

    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [open, anchorRef, items]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={tooltipRef}
      role="tooltip"
      className={cn(
        "pointer-events-none fixed z-[300] w-64 rounded-xl border-2 border-[#5c4033] bg-[#fffaf5] p-3 shadow-[0_4px_0_#5c4033]",
        !position && "invisible",
      )}
      style={
        position
          ? {
              top: position.top,
              left: position.left,
              transform:
                position.placement === "top"
                  ? "translate(-50%, -100%)"
                  : "translate(-50%, 0)",
            }
          : { top: 0, left: 0, transform: "translate(-50%, -100%)" }
      }
    >
      <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[#5c4033]">
        Contents
      </p>
      <ul className="max-h-48 space-y-1.5 overflow-y-auto">
        {items.map((child) => (
          <li
            key={child.name}
            className="flex items-start justify-between gap-2 text-xs"
          >
            <span className="font-bold text-foreground">{child.name}</span>
            <span className="shrink-0 text-right">
              <span className="block font-extrabold text-accent">
                {formatCurrency(child.absolute_value, true)}
              </span>
              <span className="text-muted-foreground">
                {formatPercent(child.percentage)} · {formatQuantity(child.quantity)}x
              </span>
            </span>
          </li>
        ))}
      </ul>
      <div
        className={cn(
          "absolute left-1/2 size-2.5 -translate-x-1/2 rotate-45 border-[#5c4033] bg-[#fffaf5]",
          position?.placement === "bottom"
            ? "bottom-full -translate-y-1/2 border-l-2 border-t-2"
            : "top-full -translate-y-1/2 border-r-2 border-b-2",
        )}
      />
    </div>,
    document.body,
  );
}

function HoldingSummary({
  node,
  nested,
}: {
  node: AssetNode;
  nested?: boolean;
}) {
  const hasChildren = node.children.length > 0;

  return (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p
            className={cn(
              "truncate font-extrabold text-foreground",
              nested ? "text-sm" : "text-lg",
            )}
          >
            {node.name}
          </p>
          <p className="text-xs font-semibold text-muted-foreground">
            {formatPercent(node.percentage)} of portfolio
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-[#e0c9b0] bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
          {node.currency}
        </span>
      </div>
      <p
        className={cn(
          "font-extrabold text-accent",
          nested ? "text-base" : "text-2xl",
        )}
      >
        {formatCurrency(node.absolute_value, true)}
      </p>
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">
          {hasChildren
            ? `${node.children.length} ${nested ? "sub-items" : "categories"}`
            : `${formatQuantity(node.quantity)} units`}
        </p>
        {!nested && hasChildren ? (
          <span className="rounded-full bg-secondary/30 px-2 py-0.5 text-[10px] font-bold text-secondary-foreground">
            {formatQuantity(node.quantity)}x
          </span>
        ) : nested ? (
          <span className="text-xs font-bold text-secondary-foreground">
            {formatQuantity(node.quantity)}x
          </span>
        ) : null}
      </div>
    </>
  );
}

function HoldingTreeCard({
  node,
  pathKey,
  expandedKeys,
  onToggle,
  nested = false,
}: {
  node: AssetNode;
  pathKey: string;
  expandedKeys: Set<string>;
  onToggle: (key: string) => void;
  nested?: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const hasChildren = node.children.length > 0;
  const isExpanded = expandedKeys.has(pathKey);

  const handleToggle = () => {
    if (hasChildren) onToggle(pathKey);
  };

  if (nested && !hasChildren) {
    return (
      <div className="rounded-xl border border-[#e0c9b0]/80 bg-muted/40 px-3 py-2">
        <HoldingSummary node={node} nested />
      </div>
    );
  }

  return (
    <article
      className={cn(
        "relative transition-[box-shadow,transform]",
        nested
          ? "rounded-xl border border-[#e0c9b0]/80 bg-card/80"
          : "rounded-2xl border-2 border-[#e0c9b0] bg-card shadow-[0_4px_0_#e0c9b0]",
        !nested && isExpanded && "shadow-[0_2px_0_#e0c9b0]",
      )}
    >
      <button
        ref={anchorRef}
        type="button"
        className={cn(
          "relative w-full text-left",
          nested ? "px-3 py-2" : "p-4",
          hasChildren && "cursor-pointer",
        )}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={handleToggle}
        aria-expanded={hasChildren ? isExpanded : undefined}
      >
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <HoldingSummary node={node} nested={nested} />
          </div>
          {hasChildren ? (
            <ChevronDown
              className={cn(
                "mt-1 size-4 shrink-0 text-muted-foreground transition-transform",
                isExpanded && "rotate-180",
              )}
            />
          ) : null}
        </div>
      </button>

      {hasChildren && hovered && !isExpanded ? (
        <ChildrenTooltip
          open
          anchorRef={anchorRef}
          items={node.children}
        />
      ) : null}

      {isExpanded && hasChildren ? (
        <div
          className={cn(
            "space-y-2 border-t border-[#e0c9b0]/80",
            nested ? "px-3 pb-3 pt-2" : "px-4 pb-4 pt-3",
          )}
        >
          {node.children.map((child) => (
            <HoldingTreeCard
              key={`${pathKey}/${child.name}`}
              node={child}
              pathKey={`${pathKey}/${child.name}`}
              expandedKeys={expandedKeys}
              onToggle={onToggle}
              nested
            />
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function HoldingsView() {
  const { data, isLoading, isError, error, refetch } = useHoldings();
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(() => new Set());

  const toggleExpanded = useCallback((key: string) => {
    setExpandedKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-36 rounded-2xl" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Could not load holdings</AlertTitle>
        <AlertDescription className="flex items-center justify-between gap-4">
          <span>{error.message}</span>
          <Button variant="outline" size="sm" onClick={() => refetch()}>
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#e0c9b0] bg-muted/50 py-16 text-center">
        <Package className="mb-3 size-10 text-muted-foreground" />
        <p className="text-lg font-extrabold">Your inventory is empty</p>
        <p className="text-sm text-muted-foreground">No holdings found for this entity.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold tracking-tight text-foreground">
          Inventory
        </h2>
        <p className="text-sm font-medium text-muted-foreground">
          Hover for a quick peek · click to expand details · open several at once
        </p>
      </div>

      <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((node) => (
          <HoldingTreeCard
            key={node.name}
            node={node}
            pathKey={node.name}
            expandedKeys={expandedKeys}
            onToggle={toggleExpanded}
          />
        ))}
      </div>
    </div>
  );
}
