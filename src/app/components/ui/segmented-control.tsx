import * as React from "react";
import { cn } from "./utils";

type SegmentedOption = { value: string; label: React.ReactNode; disabled?: boolean };

type SegmentedControlProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  options: SegmentedOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  size?: "sm" | "md";
  /** Accessible name for the group. */
  "aria-label": string;
};

/** SegmentedControl: pick exactly one of 2-5 mutually exclusive options. */
const SegmentedControl = React.forwardRef<HTMLDivElement, SegmentedControlProps>(
  ({ className, options, value, defaultValue, onValueChange, size = "md", ...props }, ref) => {
    const [inner, setInner] = React.useState(defaultValue ?? options[0]?.value);
    const current = value ?? inner;
    const enabled = options.filter((o) => !o.disabled);
    const move = (dir: 1 | -1) => {
      const idx = enabled.findIndex((o) => o.value === current);
      const next = enabled[(idx + dir + enabled.length) % enabled.length];
      if (!next) return;
      if (value === undefined) setInner(next.value);
      onValueChange?.(next.value);
    };
    return (
      <div
        ref={ref}
        role="radiogroup"
        data-slot="segmented-control"
        className={cn("inline-flex rounded-lg bg-muted p-1", className)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); move(1); }
          if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); move(-1); }
        }}
        {...props}
      >
        {options.map((o) => {
          const selected = o.value === current;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={o.disabled}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                if (value === undefined) setInner(o.value);
                onValueChange?.(o.value);
              }}
              className={cn(
                "rounded-md font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50",
                size === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm",
                selected ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    );
  },
);
SegmentedControl.displayName = "SegmentedControl";

export { SegmentedControl };
export type { SegmentedOption, SegmentedControlProps };
