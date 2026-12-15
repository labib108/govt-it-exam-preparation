"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { Popover } from "radix-ui";
import { useId, useMemo, useRef, useState } from "react";
import { cn } from "@/shared/utils/cn";

export type ComboboxOption = { value: string; label: string };

/** Most rows drawn at once, so a very long list stays fast. Typing narrows it. */
const MAX_SHOWN = 100;

/**
 * A select with a search box, for long lists. Type to filter, arrow keys and Enter to pick.
 * Looks like the plain Select trigger so forms stay consistent.
 */
export function Combobox({
  value,
  onChange,
  options,
  placeholder = "Choose…",
  searchPlaceholder = "Search…",
  emptyText = "Nothing found.",
  onBlur,
  ...trigger
}: Omit<React.ComponentProps<"button">, "value" | "onChange" | "onBlur" | "type" | "role"> & {
  value: string;
  onChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  onBlur?: () => void;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value);
  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);
  const shown = matches.slice(0, MAX_SHOWN);

  function pick(option: ComboboxOption) {
    onChange(option.value);
    setOpen(false);
  }

  function move(next: number) {
    const clamped = Math.max(0, Math.min(shown.length - 1, next));
    setActive(clamped);
    listRef.current?.querySelector<HTMLElement>(`[data-index="${clamped}"]`)?.scrollIntoView({ block: "nearest" });
  }

  return (
    <Popover.Root
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setQuery("");
          setActive(Math.max(0, options.findIndex((o) => o.value === value)));
        } else {
          onBlur?.();
        }
      }}
    >
      <Popover.Trigger asChild>
        <button
          {...trigger}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          className="flex h-11 w-full items-center justify-between gap-2 rounded-md border border-input bg-transparent px-3 py-2 text-left text-sm shadow-xs outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:h-9"
        >
          <span className={cn("line-clamp-1", !selected && "text-muted-foreground")}>{selected?.label ?? placeholder}</span>
          <ChevronDown className="size-4 shrink-0 opacity-50" aria-hidden />
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          style={{ width: "var(--radix-popover-trigger-width)" }}
          className="z-50 rounded-md border bg-popover text-popover-foreground shadow-md outline-none"
        >
          <div className="flex items-center gap-2 border-b px-3">
            <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <input
              autoFocus
              aria-label={searchPlaceholder}
              aria-controls={listId}
              aria-activedescendant={shown[active] ? `${listId}-${active}` : undefined}
              placeholder={searchPlaceholder}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  move(active + 1);
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  move(active - 1);
                } else if (e.key === "Enter") {
                  e.preventDefault(); // never submit the surrounding form
                  if (shown[active]) pick(shown[active]);
                }
              }}
              className="h-10 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
          </div>
          <div ref={listRef} id={listId} role="listbox" className="max-h-64 overflow-y-auto p-1">
            {shown.length === 0 && <p className="px-2 py-3 text-center text-sm text-muted-foreground">{emptyText}</p>}
            {shown.map((o, i) => (
              <div
                key={o.value}
                id={`${listId}-${i}`}
                data-index={i}
                role="option"
                aria-selected={o.value === value}
                onMouseMove={() => setActive(i)}
                onClick={() => pick(o)}
                className={cn(
                  "flex cursor-default items-center justify-between gap-2 rounded-sm px-2 py-2 text-sm md:py-1.5",
                  i === active && "bg-accent text-accent-foreground",
                )}
              >
                <span className="line-clamp-2">{o.label}</span>
                {o.value === value && <Check className="size-4 shrink-0" aria-hidden />}
              </div>
            ))}
            {matches.length > shown.length && (
              <p className="px-2 py-2 text-center text-xs text-muted-foreground">
                Showing {shown.length} of {matches.length}. Keep typing to narrow the list.
              </p>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
