import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { cn } from "./utils";

type NumberInputProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type"> & {
  value?: number;
  defaultValue?: number;
  min?: number;
  max?: number;
  step?: number;
  onValueChange?: (value: number) => void;
};

/** NumberInput: numeric field with decrement/increment buttons; clamps to min/max. */
const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  ({ className, value, defaultValue = 0, min = -Infinity, max = Infinity, step = 1, onValueChange, disabled, ...props }, ref) => {
    const [inner, setInner] = React.useState(defaultValue);
    const current = value ?? inner;
    const clamp = (n: number) => Math.min(max, Math.max(min, n));
    const set = (n: number) => {
      const v = clamp(n);
      if (value === undefined) setInner(v);
      onValueChange?.(v);
    };
    const btn =
      "flex size-9 items-center justify-center text-muted-foreground outline-none transition-colors hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50";
    return (
      <div data-slot="number-input" className={cn("inline-flex items-center overflow-hidden rounded-md border bg-background", className)}>
        <button type="button" aria-label="Decrease" className={btn} disabled={disabled || current <= min} onClick={() => set(current - step)}>
          <Minus className="size-4" aria-hidden="true" />
        </button>
        <input
          ref={ref}
          type="text"
          inputMode="decimal"
          role="spinbutton"
          aria-valuenow={current}
          aria-valuemin={Number.isFinite(min) ? min : undefined}
          aria-valuemax={Number.isFinite(max) ? max : undefined}
          disabled={disabled}
          value={current}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (!Number.isNaN(n)) set(n);
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") { e.preventDefault(); set(current + step); }
            if (e.key === "ArrowDown") { e.preventDefault(); set(current - step); }
          }}
          className="h-9 w-16 border-x bg-transparent text-center text-sm outline-none"
          {...props}
        />
        <button type="button" aria-label="Increase" className={btn} disabled={disabled || current >= max} onClick={() => set(current + step)}>
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>
    );
  },
);
NumberInput.displayName = "NumberInput";

export { NumberInput };
