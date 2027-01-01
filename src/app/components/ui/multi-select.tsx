"use client";

import * as React from "react";
import { Check, ChevronsUpDown, Plus, X } from "lucide-react";
import type { ComboboxOption } from "./combobox";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./command";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { cn } from "./utils";

type MultiSelectProps = Omit<React.ComponentPropsWithoutRef<"button">, "value" | "defaultValue" | "onChange" | "children"> & {
  options: ComboboxOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  /** Most values that can be chosen. */
  max?: number;
  /** Lets people add values that are not in `options`, which makes it a tags input. */
  creatable?: boolean;
  /** Adds one hidden input per value. */
  name?: string;
};

/** MultiSelect: searchable multiple choice with removable chips. Set `creatable` for free-form tags. */
const MultiSelect = React.forwardRef<HTMLButtonElement, MultiSelectProps>(
  (
    {
      options, value, defaultValue, onValueChange, placeholder = "Select…", searchPlaceholder = "Search…", emptyText = "No results found.",
      max, creatable, name, disabled, className, "aria-invalid": ariaInvalid, "aria-describedby": describedBy, ...props
    },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [inner, setInner] = React.useState<string[]>(defaultValue ?? []);
    const [message, setMessage] = React.useState("");
    const triggerRef = React.useRef<HTMLButtonElement | null>(null);
    const countId = React.useId();
    const current = value ?? inner;
    const full = max !== undefined && current.length >= max;
    const labelOf = (v: string) => options.find((o) => o.value === v)?.label ?? v;

    const set = (next: string[]) => {
      if (value === undefined) setInner(next);
      onValueChange?.(next);
    };
    const add = (v: string) => {
      if (full || current.includes(v)) return;
      set([...current, v]);
      setMessage(`${labelOf(v)} added`);
    };
    const remove = (v: string) => {
      set(current.filter((x) => x !== v));
      setMessage(`${labelOf(v)} removed`);
    };

    const typed = search.trim();
    const known = [...options.flatMap((o) => [o.label, o.value]), ...current].some((t) => t.toLowerCase() === typed.toLowerCase());
    const canCreate = Boolean(creatable && typed && !known && !full);

    return (
      <div
        data-slot="multi-select"
        className={cn(
          "flex min-h-9 w-72 flex-wrap items-center gap-1 rounded-md border bg-input-background p-1 dark:bg-input/30 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50",
          (ariaInvalid === true || ariaInvalid === "true") && "border-destructive",
          disabled && "cursor-not-allowed opacity-50",
          className,
        )}
      >
        {current.length > 0 && (
          <ul aria-label="Selected" className="contents">
            {current.map((v) => (
              <li key={v} className="inline-flex max-w-full items-center gap-0.5 rounded bg-secondary py-0.5 pr-0.5 pl-2 text-xs text-secondary-foreground">
                <span className="truncate">{labelOf(v)}</span>
                <button
                  type="button"
                  disabled={disabled}
                  aria-label={`Remove ${labelOf(v)}`}
                  className="inline-flex size-5 shrink-0 items-center justify-center rounded outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => {
                    remove(v);
                    triggerRef.current?.focus(); // this button is about to unmount
                  }}
                >
                  <X className="size-3" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <Popover open={open} onOpenChange={(o) => { setOpen(o); if (!o) setSearch(""); }}>
          <PopoverTrigger asChild>
            <button
              ref={(node) => {
                triggerRef.current = node;
                if (typeof ref === "function") ref(node);
                else if (ref) ref.current = node;
              }}
              type="button"
              role="combobox"
              aria-expanded={open}
              aria-invalid={ariaInvalid}
              aria-describedby={[countId, describedBy].filter(Boolean).join(" ")}
              disabled={disabled}
              className="flex min-h-6 min-w-20 flex-1 items-center justify-between gap-2 rounded-sm px-2 text-left text-sm text-muted-foreground outline-none"
              {...props}
            >
              <span className="truncate">{current.length ? "Add…" : placeholder}</span>
              <ChevronsUpDown className="size-4 shrink-0" aria-hidden="true" />
            </button>
          </PopoverTrigger>
          <PopoverContent className="w-72 p-0" align="start">
            <Command>
              <CommandInput
                placeholder={searchPlaceholder}
                value={search}
                onValueChange={setSearch}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !search && current.length) remove(current[current.length - 1]);
                }}
              />
              <CommandList aria-multiselectable="true">
                {!canCreate && <CommandEmpty>{emptyText}</CommandEmpty>}
                <CommandGroup>
                  {options.map((o) => {
                    const on = current.includes(o.value);
                    return (
                      <CommandItem key={o.value} value={o.value} keywords={[o.label]} aria-checked={on} disabled={o.disabled || (full && !on)} onSelect={() => (on ? remove(o.value) : add(o.value))}>
                        {o.label}
                        <Check className={cn("ml-auto size-4", on ? "opacity-100" : "opacity-0")} aria-hidden="true" />
                      </CommandItem>
                    );
                  })}
                  {canCreate && (
                    <CommandItem value={`create:${typed}`} forceMount onSelect={() => { add(typed); setSearch(""); }}>
                      <Plus className="size-4" aria-hidden="true" />
                      {`Add "${typed}"`}
                    </CommandItem>
                  )}
                </CommandGroup>
              </CommandList>
              {full && <p className="border-t p-2 text-xs text-muted-foreground">{`Limit of ${max} reached`}</p>}
            </Command>
          </PopoverContent>
        </Popover>
        <span id={countId} className="sr-only">{`${current.length} selected`}</span>
        <span role="status" className="sr-only">{message}</span>
        {name && current.map((v) => <input key={v} type="hidden" name={name} value={v} disabled={disabled} />)}
      </div>
    );
  },
);
MultiSelect.displayName = "MultiSelect";

export { MultiSelect };
export type { MultiSelectProps };
