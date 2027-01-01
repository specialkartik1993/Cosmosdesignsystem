"use client";

import * as React from "react";
import { Clock } from "lucide-react";
import { cn } from "./utils";

type TimePickerProps = Omit<React.ComponentPropsWithoutRef<"div">, "defaultValue" | "onChange"> & {
  /** 24-hour `HH:mm`, whatever the display. Pass `null` for a controlled, empty picker. */
  value?: string | null;
  defaultValue?: string | null;
  /** Called with `HH:mm` once both parts are filled, or `null` when one is cleared. */
  onValueChange?: (time: string | null) => void;
  /** 12-hour display with AM/PM, or 24-hour. The value is always 24-hour. */
  hourCycle?: 12 | 24;
  /** Minutes moved per arrow key. */
  minuteStep?: number;
  disabled?: boolean;
  /** Adds a hidden input holding the value. */
  name?: string;
  "aria-invalid"?: boolean | "true" | "false";
  "aria-required"?: boolean | "true" | "false";
};

type Parts = { h: number | null; m: number | null };
const EMPTY: Parts = { h: null, m: null };
const pad = (n: number) => String(n).padStart(2, "0");

function parse(value?: string | null): Parts {
  const match = /^(\d{1,2}):(\d{2})/.exec(value ?? "");
  if (!match) return EMPTY;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h < 24 && m < 60 ? { h, m } : EMPTY;
}
const serialize = ({ h, m }: Parts) => (h === null || m === null ? null : `${pad(h)}:${pad(m)}`);

type SegmentProps = {
  label: string;
  value: number | null;
  min: number;
  max: number;
  step: number;
  disabled?: boolean;
  invalid?: boolean;
  required?: boolean;
  id?: string;
  describedBy?: string;
  onChange: (n: number | null) => void;
  /** Called when the segment cannot take another digit. */
  onFilled?: () => void;
};

const Segment = React.forwardRef<HTMLInputElement, SegmentProps>(
  ({ label, value, min, max, step, disabled, invalid, required, id, describedBy, onChange, onFilled }, ref) => {
    const [draft, setDraft] = React.useState<string | null>(null);
    const move = (dir: 1 | -1) => {
      setDraft(null);
      if (value === null) return onChange(dir === 1 ? min : max - ((max - min) % step));
      // Snap to the step grid, then wrap.
      const offset = value - min;
      const snapped = dir === 1 ? Math.floor(offset / step) * step + step : Math.ceil(offset / step) * step - step;
      const last = max - min - ((max - min) % step);
      onChange(min + (snapped > max - min ? 0 : snapped < 0 ? last : snapped));
    };
    return (
      <input
        ref={ref}
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        role="spinbutton"
        aria-label={label}
        aria-describedby={describedBy}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value ?? undefined}
        aria-valuetext={value === null ? "Empty" : pad(value)}
        aria-invalid={invalid || undefined}
        aria-required={required || undefined}
        disabled={disabled}
        placeholder="--"
        value={draft ?? (value === null ? "" : pad(value))}
        className="w-7 rounded-sm bg-transparent text-center text-sm tabular-nums outline-none placeholder:text-muted-foreground focus:bg-primary focus:text-primary-foreground focus:placeholder:text-primary-foreground"
        onFocus={(e) => e.currentTarget.select()}
        onBlur={() => setDraft(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            move(e.key === "ArrowUp" ? 1 : -1);
          }
        }}
        onChange={(e) => {
          let digits = e.target.value.replace(/\D/g, "").slice(-2);
          if (!digits) {
            setDraft("");
            return onChange(null);
          }
          if (Number(digits) > max) digits = digits.slice(-1);
          const n = Number(digits);
          setDraft(digits);
          if (n < min) return; // a leading 0 in 12-hour mode: wait for the next digit
          onChange(n);
          if (digits.length === 2 || n * 10 > max) {
            setDraft(null);
            onFilled?.();
          }
        }}
      />
    );
  },
);
Segment.displayName = "TimePickerSegment";

/** TimePicker: a typed time of day. Type digits, or use the arrow keys on each part. */
const TimePicker = React.forwardRef<HTMLDivElement, TimePickerProps>(
  (
    {
      value, defaultValue, onValueChange, hourCycle = 24, minuteStep = 1, disabled, name, id, className,
      "aria-invalid": ariaInvalid, "aria-required": ariaRequired, "aria-describedby": describedBy, ...props
    },
    ref,
  ) => {
    const [parts, setParts] = React.useState<Parts>(() => parse(value ?? defaultValue));
    const [pm, setPm] = React.useState(() => (parts.h ?? 0) >= 12);
    const minuteRef = React.useRef<HTMLInputElement>(null);
    const invalid = ariaInvalid === true || ariaInvalid === "true";
    const required = ariaRequired === true || ariaRequired === "true";

    // Follow a controlled value, but keep a half-typed time while the value is still null.
    React.useEffect(() => {
      if (value === undefined || value === serialize(parts)) return;
      const next = parse(value);
      setParts(next);
      if (next.h !== null) setPm(next.h >= 12);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value]);

    const update = (next: Parts) => {
      const before = serialize(parts);
      const after = serialize(next);
      setParts(next);
      if (next.h !== null) setPm(next.h >= 12);
      if (after !== before) onValueChange?.(after);
    };

    const twelve = hourCycle === 12;
    const shownHour = parts.h === null ? null : twelve ? parts.h % 12 || 12 : parts.h;
    const setHour = (n: number | null) => update({ ...parts, h: n === null ? null : twelve ? (n % 12) + (pm ? 12 : 0) : n });

    return (
      <div
        ref={ref}
        role="group"
        aria-describedby={describedBy}
        data-slot="time-picker"
        data-disabled={disabled || undefined}
        className={cn(
          "inline-flex h-9 w-fit items-center gap-0.5 rounded-md border bg-input-background px-3 dark:bg-input/30 focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50",
          invalid && "border-destructive",
          className,
        )}
        {...props}
      >
        <Clock className="mr-1.5 size-4 text-muted-foreground" aria-hidden="true" />
        <Segment id={id} label="Hour" value={shownHour} min={twelve ? 1 : 0} max={twelve ? 12 : 23} step={1} disabled={disabled} invalid={invalid} required={required} describedBy={describedBy} onChange={setHour} onFilled={() => minuteRef.current?.focus()} />
        <span aria-hidden="true">:</span>
        <Segment ref={minuteRef} label="Minute" value={parts.m} min={0} max={59} step={minuteStep} disabled={disabled} invalid={invalid} required={required} onChange={(m) => update({ ...parts, m })} />
        {twelve && (
          <select
            aria-label="AM or PM"
            disabled={disabled}
            value={pm ? "pm" : "am"}
            onChange={(e) => {
              const next = e.target.value === "pm";
              setPm(next);
              if (parts.h !== null) update({ ...parts, h: (parts.h % 12) + (next ? 12 : 0) });
            }}
            className="ml-1 rounded-sm bg-transparent text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring [&>option]:bg-popover [&>option]:text-popover-foreground"
          >
            <option value="am">AM</option>
            <option value="pm">PM</option>
          </select>
        )}
        {name && <input type="hidden" name={name} value={serialize(parts) ?? ""} disabled={disabled} />}
      </div>
    );
  },
);
TimePicker.displayName = "TimePicker";

export { TimePicker };
export type { TimePickerProps };
