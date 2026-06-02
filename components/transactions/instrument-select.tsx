"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useInstrument, useInstrumentPicker } from "@/hooks/use-instruments";
import type { Instrument } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { Check, ChevronDown } from "lucide-react";
import { memo, useId, useState } from "react";

function InstrumentSelectInner({
  value,
  onChange,
  initialInstrument,
}: {
  value: number;
  onChange: (instrumentId: number) => void;
  initialInstrument?: Instrument;
}) {
  const triggerId = useId();
  const searchId = `${triggerId}-search`;
  const [browseOpen, setBrowseOpen] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 250);

  const {
    instruments,
    loading,
    loadingMore,
    hasMore,
    loadMore,
    selectedFromLoaded,
    error,
  } = useInstrumentPicker({
    search: debouncedSearch,
    enabled: browseOpen,
  });

  const selectedFromPages = value > 0 ? selectedFromLoaded(value) : undefined;
  const needsFetch = value > 0 && !selectedFromPages && !initialInstrument;
  const { data: selectedFetched } = useInstrument(needsFetch ? value : null);
  const selected =
    selectedFromPages ?? initialInstrument ?? selectedFetched ?? undefined;

  const selectedLabel = selected
    ? `${selected.symbol} — ${selected.name}`
    : value > 0
      ? `Instrument #${value}`
      : null;

  const handleOpenChange = (open: boolean) => {
    setBrowseOpen(open);
    if (!open) setSearch("");
  };

  return (
    <div className="space-y-1.5">
      <Label htmlFor={triggerId}>Instrument</Label>

      <Popover open={browseOpen} onOpenChange={handleOpenChange} modal={false}>
        <PopoverTrigger asChild>
          <Button
            id={triggerId}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={browseOpen}
            aria-controls={browseOpen ? searchId : undefined}
            className={cn(
              "h-8 w-full justify-between gap-2 px-2.5 font-normal",
              !selectedLabel && "text-muted-foreground",
            )}
          >
            <span className="min-w-0 truncate text-left text-sm">
              {selectedLabel ?? "Choose an instrument…"}
            </span>
            <ChevronDown
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-transform",
                browseOpen && "rotate-180",
              )}
            />
          </Button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            document.getElementById(searchId)?.focus();
          }}
        >
          <div className="border-b border-border p-2">
            <Input
              id={searchId}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by symbol or name"
              autoComplete="off"
            />
          </div>

          <div className="max-h-48 overflow-y-auto">
            {loading && instruments.length === 0 ? (
              <div className="space-y-2 p-3">
                <Skeleton className="h-8 rounded-lg" />
                <Skeleton className="h-8 rounded-lg" />
              </div>
            ) : null}
            {error ? (
              <p className="p-3 text-sm text-destructive">{error}</p>
            ) : null}
            {!loading && instruments.length === 0 ? (
              <p className="p-3 text-sm text-muted-foreground">
                {debouncedSearch.trim()
                  ? "No matches in loaded instruments. Load more or refine your search."
                  : "Type to search, or load more instruments below."}
              </p>
            ) : null}
            <ul className="divide-y divide-border/70">
              {instruments.map((instrument) => {
                const isSelected = value === instrument.id;
                return (
                  <li key={instrument.id}>
                    <button
                      type="button"
                      className={cn(
                        "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-muted/60",
                        isSelected && "bg-secondary/20",
                      )}
                      onClick={() => {
                        onChange(instrument.id);
                        handleOpenChange(false);
                      }}
                    >
                      <span className="min-w-0 truncate">
                        <span className="font-semibold">{instrument.symbol}</span>
                        <span className="text-muted-foreground">
                          {" "}
                          — {instrument.name}
                        </span>
                      </span>
                      {isSelected ? (
                        <Check className="size-4 shrink-0 text-secondary" />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
            {hasMore ? (
              <div className="border-t border-border/70 p-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? "Loading…" : "Load more instruments"}
                </Button>
              </div>
            ) : null}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export const InstrumentSelect = memo(InstrumentSelectInner);
