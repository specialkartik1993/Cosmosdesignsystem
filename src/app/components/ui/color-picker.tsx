"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { cn } from "./utils";

/** Returns `#rrggbb` in lower case, or null when the text is not a hex colour. Accepts `#abc` and a missing `#`. */
function normalizeHex(input: string): string | null {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(input.trim());
  if (!m) return null;
  const h = m[1].toLowerCase();
  return `#${h.length === 3 ? [...h].map((c) => c + c).join("") : h}`;
}

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio of two hex colours, from 1 to 21. */
function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

type ColorPickerProps = Omit<React.ComponentPropsWithoutRef<"button">, "value" | "defaultValue" | "onChange" | "children"> & {
  /** Hex colour such as `#5558e3`. */
  value?: string;
  defaultValue?: string;
  /** Called with a lower-case `#rrggbb`. */
  onValueChange?: (hex: string) => void;
  /** Preset colours. Name them so people who cannot see them can choose. */
  swatches?: (string | { value: string; label: string })[];
  /** Shows whether white or black text is readable on the colour. */
  showContrast?: boolean;
  /** Adds a hidden input holding the value. */
  name?: string;
};

const DEFAULT_SWATCHES = [
  { value: "#dc2626", label: "Red" }, { value: "#ea580c", label: "Orange" }, { value: "#ca8a04", label: "Yellow" }, { value: "#16a34a", label: "Green" },
  { value: "#0891b2", label: "Cyan" }, { value: "#2563eb", label: "Blue" }, { value: "#5558e3", label: "Indigo" }, { value: "#9333ea", label: "Purple" },
  { value: "#db2777", label: "Pink" }, { value: "#64748b", label: "Slate" }, { value: "#0a0a0b", label: "Black" }, { value: "#ffffff", label: "White" },
];

/** ColorPicker: preset swatches, the system colour picker and a hex field, with a contrast check. */
const ColorPicker = React.forwardRef<HTMLButtonElement, ColorPickerProps>(
  (
    {
      value, defaultValue = "#5558e3", onValueChange, swatches = DEFAULT_SWATCHES, showContrast, name, disabled, className, id,
      "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy, ...props
    },
    ref,
  ) => {
    const [inner, setInner] = React.useState(() => normalizeHex(defaultValue) ?? "#000000");
    const [draft, setDraft] = React.useState<string | null>(null);
    const valueId = React.useId();
    const current = (value !== undefined && normalizeHex(value)) || inner;
    const draftInvalid = draft !== null && normalizeHex(draft) === null;

    const choose = (raw: string) => {
      const next = normalizeHex(raw);
      if (!next) return;
      setInner(next);
      if (next !== current) onValueChange?.(next);
    };

    const named = Boolean(id || ariaLabel || labelledBy);
    const onWhite = contrastRatio(current, "#ffffff");
    const onBlack = contrastRatio(current, "#000000");
    const best = onWhite >= 4.5 ? { text: "White", ratio: onWhite } : { text: "Black", ratio: onBlack };
    return (
      <Popover onOpenChange={() => setDraft(null)}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            type="button"
            variant="outline"
            id={id}
            disabled={disabled}
            aria-label={ariaLabel ?? (named ? undefined : `Colour ${current}`)}
            aria-labelledby={labelledBy}
            aria-describedby={[named && valueId, describedBy].filter(Boolean).join(" ") || undefined}
            data-slot="color-picker"
            className={cn("w-36 justify-start font-normal aria-invalid:border-destructive", className)}
            {...props}
          >
            <span className="size-4 shrink-0 rounded-sm border" style={{ backgroundColor: current }} aria-hidden="true" />
            <span id={valueId} className="font-mono text-sm">{current}</span>
          </Button>
        </PopoverTrigger>
        {name && <input type="hidden" name={name} value={current} disabled={disabled} />}
        <PopoverContent className="w-64 space-y-3" align="start" aria-label="Choose a colour">
          {swatches.length > 0 && (
            <div role="group" aria-label="Presets" className="grid grid-cols-6 gap-2">
              {swatches.map((s) => {
                const item = typeof s === "string" ? { value: s, label: s } : s;
                const hex = normalizeHex(item.value);
                if (!hex) return null;
                const on = hex === current;
                return (
                  <button
                    key={item.value}
                    type="button"
                    aria-label={item.label}
                    aria-pressed={on}
                    title={item.label}
                    onClick={() => { setDraft(null); choose(hex); }}
                    className="flex size-7 items-center justify-center rounded-md border outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    style={{ backgroundColor: hex, color: contrastRatio(hex, "#ffffff") >= 4.5 ? "#ffffff" : "#000000" }}
                  >
                    {on && <Check className="size-4" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          )}
          <div className="flex items-center gap-2">
            <input type="color" aria-label="Custom colour" value={current} onChange={(e) => { setDraft(null); choose(e.target.value); }} className="h-9 w-12 shrink-0 cursor-pointer rounded-md border bg-transparent p-1 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" />
            <Input aria-label="Hex value" aria-invalid={draftInvalid || undefined} spellCheck={false} autoComplete="off" className="font-mono" value={draft ?? current} onChange={(e) => { setDraft(e.target.value); if (/^#?[0-9a-f]{6}$/i.test(e.target.value.trim())) choose(e.target.value); }} onBlur={() => { if (draft !== null) choose(draft); setDraft(null); }} />
          </div>
          {showContrast && <p className="text-xs text-muted-foreground">{`${best.text} text on this colour: ${(Math.floor(best.ratio * 10) / 10).toFixed(1)}:1, passes AA`}</p>}
        </PopoverContent>
      </Popover>
    );
  },
);
ColorPicker.displayName = "ColorPicker";

export { ColorPicker };
export type { ColorPickerProps };
