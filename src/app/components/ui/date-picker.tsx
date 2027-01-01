"use client";

import * as React from "react";
import { CalendarIcon } from "lucide-react";
import type { Matcher } from "react-day-picker";
import { Button } from "./button";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { cn } from "./utils";

type DatePickerProps = Omit<React.ComponentPropsWithoutRef<"button">, "value" | "defaultValue" | "onChange" | "children"> & {
  /** Selected date. Pass `null` for a controlled, empty picker. */
  value?: Date | null;
  defaultValue?: Date | null;
  onValueChange?: (date: Date | null) => void;
  /** Earliest day that can be picked. */
  min?: Date;
  /** Latest day that can be picked. */
  max?: Date;
  /** More days to block, for example `{ dayOfWeek: [0, 6] }`. */
  disabledDays?: Matcher | Matcher[];
  placeholder?: string;
  /** BCP 47 locale for the displayed date. Defaults to the browser's. */
  locale?: string;
  formatOptions?: Intl.DateTimeFormatOptions;
  /** Hides the Clear button, for required fields. */
  hideClear?: boolean;
  /** Adds a hidden input holding the date as `YYYY-MM-DD`. */
  name?: string;
};

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

/** Local calendar day. `toISOString` would shift the day in time zones ahead of UTC. */
const toDateString = (d: Date) =>
  `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** DatePicker: a single date chosen from a calendar. For a start and end date, use CalendarMonth with useDateRangePicker. */
const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      value, defaultValue = null, onValueChange, min, max, disabledDays, placeholder = "Pick a date", locale,
      formatOptions = { dateStyle: "medium" }, hideClear, name, disabled, className, id,
      "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy, ...props
    },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);
    const [inner, setInner] = React.useState<Date | null>(defaultValue);
    const valueId = React.useId();
    const current = value === undefined ? inner : value;

    const choose = (next: Date | null) => {
      if (value === undefined) setInner(next);
      onValueChange?.(next);
      setOpen(false);
    };

    const extra = disabledDays === undefined ? [] : Array.isArray(disabledDays) ? disabledDays : [disabledDays];
    const blocked: Matcher[] = [...(min ? [{ before: min }] : []), ...(max ? [{ after: max }] : []), ...extra];
    const today = startOfDay(new Date());
    const defaultMonth = current ?? (min && min > today ? min : max && max < today ? max : today);

    // A label replaces the button's text as its name, so the chosen date is exposed as the description.
    const named = Boolean(id || ariaLabel || labelledBy);
    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            type="button"
            variant="outline"
            id={id}
            disabled={disabled}
            aria-label={ariaLabel}
            aria-labelledby={labelledBy}
            aria-describedby={[named && valueId, describedBy].filter(Boolean).join(" ") || undefined}
            data-slot="date-picker"
            className={cn("w-56 justify-start font-normal aria-invalid:border-destructive", !current && "text-muted-foreground", className)}
            {...props}
          >
            <CalendarIcon aria-hidden="true" />
            <span id={valueId} className="truncate">{current ? new Intl.DateTimeFormat(locale, formatOptions).format(current) : placeholder}</span>
          </Button>
        </PopoverTrigger>
        {name && <input type="hidden" name={name} value={current ? toDateString(current) : ""} disabled={disabled} />}
        <PopoverContent className="w-auto p-0" align="start" aria-label="Choose a date">
          <Calendar mode="single" required initialFocus selected={current ?? undefined} defaultMonth={defaultMonth} disabled={blocked} fromDate={min} toDate={max} onSelect={(d: Date | undefined) => d && choose(d)} />
          {current && !hideClear && (
            <div className="border-t p-2">
              <Button type="button" variant="ghost" size="sm" className="w-full" onClick={() => choose(null)}>Clear</Button>
            </div>
          )}
        </PopoverContent>
      </Popover>
    );
  },
);
DatePicker.displayName = "DatePicker";

export { DatePicker };
export type { DatePickerProps };
