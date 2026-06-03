"use client";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useHoldings } from "@/hooks/use-holdings";
import type { AssetNode } from "@/lib/api/types";
import { formatCurrency, formatPercent, formatQuantity } from "@/lib/finance/format";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ChevronRight, Layers, Package } from "lucide-react";
import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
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

const STRIP_COLORS = [
  "bg-chart-1",
  "bg-chart-2",
  "bg-chart-3",
  "bg-chart-4",
  "bg-chart-5",
] as const;

function childShareOf(parent: AssetNode, child: AssetNode) {
  if (parent.absolute_value <= 0) return 0;
  return (child.absolute_value / parent.absolute_value) * 100;
}

function AllocationStrip({ parent }: { parent: AssetNode }) {
  if (parent.children.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex h-3.5 overflow-hidden rounded-full border-2 border-[#e0c9b0] bg-muted/60 shadow-inner">
        {parent.children.map((child, index) => {
          const width = childShareOf(parent, child);
          if (width <= 0) return null;
          return (
            <div
              key={child.name}
              className={cn(
                STRIP_COLORS[index % STRIP_COLORS.length],
                "min-w-1 transition-[width] duration-300 first:rounded-l-full last:rounded-r-full",
              )}
              style={{ width: `${width}%` }}
              title={`${child.name} · ${formatPercent(width)}`}
            />
          );
        })}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1">
        {parent.children.map((child, index) => (
          <span
            key={child.name}
            className="inline-flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground"
          >
            <span
              className={cn(
                "size-2 rounded-full",
                STRIP_COLORS[index % STRIP_COLORS.length],
              )}
            />
            {child.name}
          </span>
        ))}
      </div>
    </div>
  );
}

function HoldingCard({
  node,
  onSelect,
}: {
  node: AssetNode;
  onSelect: (node: AssetNode) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);
  const hasChildren = node.children.length > 0;

  return (
    <>
    <button
      ref={anchorRef}
      type="button"
      onClick={() => onSelect(node)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "cursor-pointer",
        "group relative w-full rounded-2xl border-2 border-[#e0c9b0] bg-card p-4 text-left",
        "shadow-[0_4px_0_#e0c9b0] transition-[transform,box-shadow] duration-200",
        "hover:-translate-y-0.5 hover:shadow-[0_6px_0_#e0c9b0] active:translate-y-0.5 active:shadow-[0_2px_0_#e0c9b0]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-lg font-extrabold text-foreground">{node.name}</p>
          <p className="text-xs font-semibold text-muted-foreground">
            {formatPercent(node.percentage)} of portfolio
          </p>
        </div>
        <span className="shrink-0 rounded-full border border-[#e0c9b0] bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
          {node.currency}
        </span>
      </div>

      <p className="mt-3 text-2xl font-extrabold text-accent">
        {formatCurrency(node.absolute_value, true)}
      </p>

      <div className="mt-3 flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-muted-foreground">
          {hasChildren
            ? `${node.children.length} categories`
            : `${formatQuantity(node.quantity)} units`}
        </p>
        <span
          className={cn(
            "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors",
            hasChildren
              ? "bg-secondary/30 text-secondary-foreground group-hover:bg-secondary/50"
              : "text-muted-foreground group-hover:text-foreground",
          )}
        >
          {hasChildren ? (
            <>
              <Layers className="size-3" />
              Breakdown
            </>
          ) : (
            <>
              Details
              <ArrowUpRight className="size-3 opacity-0 transition-opacity group-hover:opacity-100" />
            </>
          )}
        </span>
      </div>
    </button>

    {hasChildren && hovered ? (
      <ChildrenTooltip open anchorRef={anchorRef} items={node.children} />
    ) : null}
    </>
  );
}

function BreakdownRow({
  child,
  parent,
  index,
  onDrill,
}: {
  child: AssetNode;
  parent: AssetNode;
  index: number;
  onDrill: (node: AssetNode) => void;
}) {
  const hasChildren = child.children.length > 0;
  const share = childShareOf(parent, child);

  return (
    <button
      type="button"
      disabled={!hasChildren}
      onClick={() => hasChildren && onDrill(child)}
      className={cn(
        "w-full rounded-xl border border-[#e0c9b0]/80 bg-card/90 p-3 text-left transition-colors",
        hasChildren &&
          "cursor-pointer hover:border-[#e0c9b0] hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        !hasChildren && "cursor-default",
      )}
    >
      <div className="mb-2 flex items-center gap-2">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className={cn(
              "h-full rounded-full",
              STRIP_COLORS[index % STRIP_COLORS.length],
            )}
            style={{ width: `${share}%` }}
          />
        </div>
        <span className="shrink-0 text-[10px] font-extrabold text-muted-foreground">
          {formatPercent(share)}
        </span>
      </div>

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate font-extrabold text-foreground">{child.name}</p>
          <p className="text-xs font-medium text-muted-foreground">
            {formatPercent(child.percentage)} portfolio · {formatQuantity(child.quantity)}x
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-right text-sm font-extrabold text-accent">
            {formatCurrency(child.absolute_value, true)}
          </span>
          {hasChildren ? (
            <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
          ) : null}
        </div>
      </div>
    </button>
  );
}

function HoldingDetailDialog({
  open,
  onOpenChange,
  path,
  onNavigate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  path: AssetNode[];
  onNavigate: (nextPath: AssetNode[]) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const node = path[path.length - 1];

  useLayoutEffect(() => {
    if (open && node) {
      scrollRef.current?.scrollTo({ top: 0 });
    }
  }, [open, path, node]);

  if (!node) return null;

  const hasChildren = node.children.length > 0;

  const handleDrill = (child: AssetNode) => {
    onNavigate([...path, child]);
  };

  const handleBreadcrumb = (index: number) => {
    onNavigate(path.slice(0, index + 1));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="z-[200] flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden rounded-3xl border-2 border-[#e0c9b0] bg-[#fffaf5] p-0 shadow-[0_8px_0_#e0c9b0] sm:max-w-lg">
        <div className="shrink-0 border-b border-[#e0c9b0]/80 bg-gradient-to-br from-secondary/20 via-card to-card px-4 pb-4 pt-5 sm:px-6 sm:pb-5 sm:pt-6">
          {path.length > 1 ? (
            <nav aria-label="Breakdown path" className="mb-3 flex flex-wrap items-center gap-1">
              {path.map((crumb, index) => (
                <span key={`${crumb.name}-${index}`} className="inline-flex items-center gap-1">
                  {index > 0 ? (
                    <ChevronRight className="size-3 text-muted-foreground/60" aria-hidden />
                  ) : null}
                  {index < path.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => handleBreadcrumb(index)}
                      className="cursor-pointer rounded-md px-1 text-[11px] font-bold text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
                    >
                      {crumb.name}
                    </button>
                  ) : (
                    <span className="px-1 text-[11px] font-extrabold text-foreground">
                      {crumb.name}
                    </span>
                  )}
                </span>
              ))}
            </nav>
          ) : null}

          <DialogHeader className="gap-1 text-left">
            <div className="flex items-start justify-between gap-3 pt-4">
              <DialogTitle className="font-display text-2xl font-extrabold tracking-tight text-foreground">
                {node.name}
              </DialogTitle>
              <span className="shrink-0 rounded-full border border-[#e0c9b0] bg-muted px-2.5 py-1 text-[10px] font-bold text-muted-foreground">
                {node.currency}
              </span>
            </div>
            <DialogDescription className="sr-only">
              Holding details for {node.name}
            </DialogDescription>
          </DialogHeader>

          <p className="mt-4 text-3xl font-extrabold text-accent">
            {formatCurrency(node.absolute_value, true)}
          </p>

          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-bold text-muted-foreground">
              {formatPercent(node.percentage)} of portfolio
            </span>
            <span className="rounded-full bg-secondary/25 px-2.5 py-1 text-xs font-bold text-secondary-foreground">
              {formatQuantity(node.quantity)} units
            </span>
          </div>

          {hasChildren ? (
            <div className="mt-5">
              <AllocationStrip parent={node} />
            </div>
          ) : null}
        </div>

        <div
          ref={scrollRef}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-5"
        >
          {hasChildren ? (
            <div className="space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wide text-[#5c4033]">
                {node.children.length} {node.children.length === 1 ? "category" : "categories"}
              </p>
              {node.children.map((child, index) => (
                <BreakdownRow
                  key={child.name}
                  child={child}
                  parent={node}
                  index={index}
                  onDrill={handleDrill}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-[#e0c9b0] bg-muted/40 px-4 py-8 text-center">
              <Package className="mx-auto mb-2 size-8 text-muted-foreground" />
              <p className="font-extrabold text-foreground">Leaf holding</p>
              <p className="text-sm text-muted-foreground">
                No sub-categories — this is a direct position.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function HoldingsView() {
  const { data, isLoading, isError, error, refetch } = useHoldings();
  const [dialogPath, setDialogPath] = useState<AssetNode[]>([]);
  const dialogOpen = dialogPath.length > 0;

  const openHolding = useCallback((node: AssetNode) => {
    setDialogPath([node]);
  }, []);

  const handleDialogOpenChange = useCallback((open: boolean) => {
    if (!open) setDialogPath([]);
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
    <>
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-xl font-extrabold tracking-tight text-foreground">
            Inventory
          </h2>
          <p className="text-sm font-medium text-muted-foreground">
            Hover for a quick peek · click to open the breakdown ledger
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((node) => (
            <HoldingCard key={node.name} node={node} onSelect={openHolding} />
          ))}
        </div>
      </div>

      <HoldingDetailDialog
        open={dialogOpen}
        onOpenChange={handleDialogOpenChange}
        path={dialogPath}
        onNavigate={setDialogPath}
      />
    </>
  );
}
