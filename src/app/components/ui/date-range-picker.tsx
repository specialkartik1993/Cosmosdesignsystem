"use client";

import * as React from "react";
import { Button } from "./button";
import { Calendar as MonthCalendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { TimePicker } from "./time-picker";
import { cn } from "./utils";
import {
  ChevronLeft, ChevronRight, Calendar
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */

export interface DateRange {
  start: Date | null;
  end: Date | null;
}

export interface DateRangePreset {
  label: string;
  getValue: () => DateRange;
}

export interface DateRangePickerProps
  extends Omit<React.ComponentPropsWithoutRef<"button">, "value" | "defaultValue" | "onChange" | "children"> {
  /** Current selected range. Pass `{ start: null, end: null }` for a controlled, empty picker. */
  value?: DateRange;
  /** Starting range when uncontrolled */
  defaultValue?: DateRange;
  /** Called with a complete range, or an empty one after Clear. A half-picked range is not reported. */
  onChange?: (range: DateRange) => void;
  /** Min selectable date */
  minDate?: Date;
  /** Max selectable date */
  maxDate?: Date;
  /** Shortcut ranges. Defaults to `getDefaultPresets()`; pass `[]` to hide them. */
  presets?: DateRangePreset[];
  /** Show two months side by side */
  dualCalendar?: boolean;
  /** Add a start and an end time. Without it both dates are at midnight, so `end` is the start of the last day. */
  enableTime?: boolean;
  /** Placeholder text */
  placeholder?: string;
  /** Disabled state */
  disabled?: boolean;
  /** BCP 47 locale for the displayed range. Defaults to the browser's. */
  locale?: string;
  /** Hides the Clear button, for required fields */
  hideClear?: boolean;
  /** Names of hidden inputs holding `YYYY-MM-DD`, or `YYYY-MM-DDTHH:mm` with `enableTime` */
  startName?: string;
  endName?: string;
  /** Additional className */
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Constants                                                           */
/* ------------------------------------------------------------------ */

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

/* ------------------------------------------------------------------ */
/*  Utilities                                                           */
/* ------------------------------------------------------------------ */

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export function isSameDay(a: Date | null, b: Date | null): boolean {
  if (!a || !b) return false;
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function isInRange(date: Date, start: Date | null, end: Date | null): boolean {
  if (!start || !end) return false;
  return date > start && date < end;
}

export function isBeforeDate(a: Date, b: Date): boolean {
  return a.getTime() < b.getTime();
}

function toLocalIso(d: Date): string {
  return `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function formatDate(d: Date | null, format: "short" | "long" | "iso" = "short"): string {
  if (!d) return "—";
  switch (format) {
    case "long":
      return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    case "iso":
      return toLocalIso(d); // toISOString would give the previous day in time zones ahead of UTC
    default:
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
}

export function formatDateRange(range: DateRange): string {
  if (!range.start && !range.end) return "Select date range";
  if (range.start && !range.end) return `${formatDate(range.start)} → ...`;
  return `${formatDate(range.start)} → ${formatDate(range.end)}`;
}

/** Calculate difference in days between two dates */
export function daysDifference(start: Date | null, end: Date | null): number {
  if (!start || !end) return 0;
  // A clock change makes one day 23 or 25 hours long, so take the offset out first.
  const shift = (end.getTimezoneOffset() - start.getTimezoneOffset()) * 60_000;
  return Math.ceil((end.getTime() - start.getTime() - shift) / (1000 * 60 * 60 * 24));
}

/* ------------------------------------------------------------------ */
/*  Default presets                                                     */
/* ------------------------------------------------------------------ */

export function getDefaultPresets(): DateRangePreset[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return [
    {
      label: "Today",
      getValue: () => ({ start: new Date(today), end: new Date(today) }),
    },
    {
      label: "Yesterday",
      getValue: () => {
        const d = new Date(today);
        d.setDate(d.getDate() - 1);
        return { start: d, end: d };
      },
    },
    {
      label: "Last 7 days",
      getValue: () => {
        const s = new Date(today);
        s.setDate(s.getDate() - 6);
        return { start: s, end: new Date(today) };
      },
    },
    {
      label: "Last 30 days",
      getValue: () => {
        const s = new Date(today);
        s.setDate(s.getDate() - 29);
        return { start: s, end: new Date(today) };
      },
    },
    {
      label: "This month",
      getValue: () => ({
        start: new Date(today.getFullYear(), today.getMonth(), 1),
        end: new Date(today),
      }),
    },
    {
      label: "Last month",
      getValue: () => ({
        start: new Date(today.getFullYear(), today.getMonth() - 1, 1),
        end: new Date(today.getFullYear(), today.getMonth(), 0),
      }),
    },
    {
      label: "This quarter",
      getValue: () => {
        const q = Math.floor(today.getMonth() / 3);
        return {
          start: new Date(today.getFullYear(), q * 3, 1),
          end: new Date(today),
        };
      },
    },
    {
      label: "This year",
      getValue: () => ({
        start: new Date(today.getFullYear(), 0, 1),
        end: new Date(today),
      }),
    },
  ];
}

/* ------------------------------------------------------------------ */
/*  Sub-component: CalendarMonth                                        */
/* ------------------------------------------------------------------ */

export interface CalendarMonthProps {
  year: number;
  month: number;
  range: DateRange;
  hoverDate?: Date | null;
  minDate?: Date;
  maxDate?: Date;
  onDateClick: (date: Date) => void;
  onDateHover?: (date: Date | null) => void;
  onMonthChange: (delta: number) => void;
  showNavigation?: boolean;
  className?: string;
}

export function CalendarMonth({
  year, month, range, hoverDate, minDate, maxDate,
  onDateClick, onDateHover, onMonthChange, showNavigation = true, className,
}: CalendarMonthProps) {
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const effectiveEnd = range.end || hoverDate;

  return (
    <div className={cn("w-full", className)}>
      {/* Month header */}
      <div className="flex items-center justify-between mb-3">
        {showNavigation ? (
          <button type="button" onClick={() => onMonthChange(-1)} className="p-1 rounded-lg hover:bg-accent/50 cursor-pointer" aria-label="Previous month">
            <ChevronLeft className="w-4 h-4 text-muted-foreground" />
          </button>
        ) : <div />}
        <span className="text-[13px]" style={{ fontWeight: 600 }}>{MONTHS[month]} {year}</span>
        {showNavigation ? (
          <button type="button" onClick={() => onMonthChange(1)} className="p-1 rounded-lg hover:bg-accent/50 cursor-pointer" aria-label="Next month">
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </button>
        ) : <div />}
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 gap-0 mb-1">
        {DAYS.map((d) => (
          <div key={d} className="text-center text-[10px] text-muted-foreground py-1" style={{ fontWeight: 600 }}>
            {d}
          </div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-0">
        {Array.from({ length: firstDay }, (_, i) => (
          <div key={`empty-${i}`} className="h-8" />
        ))}
        {Array.from({ length: daysInMonth }, (_, i) => {
          const date = new Date(year, month, i + 1);
          const isToday = isSameDay(date, today);
          const isStart = isSameDay(date, range.start);
          const isEnd = isSameDay(date, range.end);
          const inRange = range.start && effectiveEnd
            ? (isBeforeDate(range.start, effectiveEnd)
              ? isInRange(date, range.start, effectiveEnd)
              : isInRange(date, effectiveEnd, range.start))
            : false;
          const isDisabled = (minDate && date < minDate) || (maxDate && date > maxDate);

          return (
            <button type="button"
              key={i + 1}
              disabled={isDisabled}
              aria-label={formatDate(date, "long")}
              aria-pressed={isStart || isEnd}
              onClick={() => onDateClick(date)}
              onMouseEnter={() => onDateHover?.(date)}
              onMouseLeave={() => onDateHover?.(null)}
              className={cn(
                "h-8 text-[12px] rounded-md transition-all cursor-pointer relative",
                isDisabled && "opacity-30 cursor-not-allowed",
                (isStart || isEnd) && "bg-primary text-primary-foreground",
                inRange && !isStart && !isEnd && "bg-primary/10",
                isToday && !isStart && !isEnd && "border border-primary/30",
                !isStart && !isEnd && !inRange && !isDisabled && "hover:bg-accent/50"
              )}
              style={{ fontWeight: isStart || isEnd || isToday ? 600 : 400 }}
            >
              {i + 1}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hook: useDateRangePicker                                            */
/* ------------------------------------------------------------------ */

export interface UseDateRangePickerOptions {
  initialRange?: DateRange;
  minDate?: Date;
  maxDate?: Date;
}

export function useDateRangePicker(options: UseDateRangePickerOptions = {}) {
  const { initialRange = { start: null, end: null } } = options;
  const [range, setRange] = React.useState<DateRange>(initialRange);
  const [hoverDate, setHoverDate] = React.useState<Date | null>(null);
  const [isOpen, setIsOpen] = React.useState(false);
  const [leftMonth, setLeftMonth] = React.useState(() => {
    const d = initialRange.start || new Date();
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const [rightMonth, setRightMonth] = React.useState(() => {
    const d = initialRange.start || new Date();
    const next = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    return { year: next.getFullYear(), month: next.getMonth() };
  });

  const handleDateClick = React.useCallback((date: Date) => {
    setRange((prev) => {
      if (!prev.start || (prev.start && prev.end)) {
        return { start: date, end: null };
      }
      if (date < prev.start) {
        return { start: date, end: prev.start };
      }
      return { start: prev.start, end: date };
    });
  }, []);

  const applyPreset = React.useCallback((preset: DateRangePreset) => {
    const value = preset.getValue();
    setRange(value);
    if (value.start) {
      setLeftMonth({ year: value.start.getFullYear(), month: value.start.getMonth() });
      const next = new Date(value.start.getFullYear(), value.start.getMonth() + 1, 1);
      setRightMonth({ year: next.getFullYear(), month: next.getMonth() });
    }
  }, []);

  const clear = React.useCallback(() => setRange({ start: null, end: null }), []);

  const changeLeftMonth = React.useCallback((delta: number) => {
    setLeftMonth((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  }, []);

  const changeRightMonth = React.useCallback((delta: number) => {
    setRightMonth((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  }, []);

  const days = daysDifference(range.start, range.end);

  return {
    range, setRange,
    hoverDate, setHoverDate,
    isOpen, setIsOpen,
    leftMonth, rightMonth,
    changeLeftMonth, changeRightMonth,
    handleDateClick, applyPreset, clear,
    days,
    formattedRange: formatDateRange(range),
  };
}

/* ------------------------------------------------------------------ */
/*  DateRangePicker                                                     */
/* ------------------------------------------------------------------ */

const EMPTY_RANGE: DateRange = { start: null, end: null };
const dayOf = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const timeOf = (d: Date | null) => (d ? `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}` : null);
const withTime = (d: Date, time: string) => {
  const [h, m] = time.split(":").map(Number);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
};

/** DateRangePicker: a start and end date chosen from a calendar or a shortcut, with optional times. For one date use DatePicker. */
export const DateRangePicker = React.forwardRef<HTMLButtonElement, DateRangePickerProps>(
  (
    {
      value, defaultValue = EMPTY_RANGE, onChange, minDate, maxDate, presets, dualCalendar = false, enableTime = false, placeholder = "Pick a date range",
      disabled, locale, hideClear, startName, endName, className, id,
      "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy, ...props
    },
    ref,
  ) => {
    const valueId = React.useId();
    const [open, setOpen] = React.useState(false);
    const [inner, setInner] = React.useState<DateRange>(defaultValue);
    const current = value ?? inner;
    const [draft, setDraft] = React.useState<DateRange>(current);
    const [hover, setHover] = React.useState<Date | null>(null);
    const [month, setMonth] = React.useState<Date>(() => current.start ?? new Date());
    const shortcuts = React.useMemo(() => presets ?? getDefaultPresets(), [presets, open]); // "today" moves on if the page stays open

    const commit = (range: DateRange) => {
      if (value === undefined) setInner(range);
      onChange?.(range);
    };

    const change = (next: boolean) => {
      if (next) {
        setDraft(current);
        setMonth(current.start ?? (maxDate && maxDate < new Date() ? maxDate : minDate && minDate > new Date() ? minDate : new Date()));
      }
      setHover(null);
      setOpen(next);
    };

    const startTime = timeOf(draft.start) ?? "00:00";
    const endTime = draft.end ? timeOf(draft.end)! : "23:59";

    const pickDay = (day: Date) => {
      if (!draft.start || draft.end) {
        setDraft({ start: enableTime ? withTime(day, startTime) : dayOf(day), end: null });
        return;
      }
      const [a, b] = dayOf(day) < dayOf(draft.start) ? [day, draft.start] : [draft.start, day];
      const range = enableTime ? { start: withTime(a, startTime), end: withTime(b, endTime) } : { start: dayOf(a), end: dayOf(b) };
      setDraft(range);
      commit(range);
      if (!enableTime) change(false);
    };

    const backwards = Boolean(draft.start && draft.end && draft.end < draft.start);
    const pickTime = (edge: "start" | "end", time: string | null) => {
      const date = draft[edge];
      if (!time || !date) return;
      const range = { ...draft, [edge]: withTime(date, time) };
      setDraft(range);
      if (range.start && range.end && range.end >= range.start) commit(range);
    };

    const outside = (r: DateRange) => Boolean((minDate && r.start && dayOf(r.start) < dayOf(minDate)) || (maxDate && r.end && dayOf(r.end) > dayOf(maxDate)));
    const applyPreset = (preset: DateRangePreset) => {
      const r = preset.getValue();
      const range = enableTime && r.start && r.end ? { start: withTime(r.start, "00:00"), end: withTime(r.end, "23:59") } : r;
      setDraft(range);
      commit(range);
      if (enableTime) setMonth(range.start ?? month);
      else change(false);
    };

    // formatRange is newer than the ES2020 types this project targets.
    const format = new Intl.DateTimeFormat(locale, enableTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }) as Intl.DateTimeFormat & { formatRange(a: Date, b: Date): string };
    const text = current.start && current.end && current.end >= current.start ? format.formatRange(current.start, current.end) : current.start ? format.format(current.start) : placeholder;
    const iso = (d: Date | null) => (d ? toLocalIso(d) + (enableTime ? `T${timeOf(d)}` : "") : "");
    const preview = draft.start && !draft.end && hover ? (hover < draft.start ? { from: hover, to: draft.start } : { from: draft.start, to: hover }) : undefined;
    const named = Boolean(id || ariaLabel || labelledBy);

    return (
      <Popover open={open} onOpenChange={change}>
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
            data-slot="date-range-picker"
            className={cn("w-72 justify-start font-normal aria-invalid:border-destructive", !current.start && "text-muted-foreground", className)}
            {...props}
          >
            <Calendar aria-hidden="true" />
            <span id={valueId} className="truncate">{text}</span>
          </Button>
        </PopoverTrigger>
        {startName && <input type="hidden" name={startName} value={iso(current.start)} disabled={disabled} />}
        {endName && <input type="hidden" name={endName} value={iso(current.end)} disabled={disabled} />}
        <PopoverContent className="max-h-(--radix-popover-content-available-height) w-auto max-w-[calc(100vw-1rem)] overflow-auto p-0" align="start" aria-label="Choose a date range">
          <div className="flex flex-col sm:flex-row">
            {shortcuts.length > 0 && (
              <div role="group" aria-label="Shortcuts" className="flex flex-wrap gap-1 border-b p-2 sm:flex-col sm:flex-nowrap sm:border-r sm:border-b-0">
                {shortcuts.map((p) => (
                  <Button key={p.label} type="button" variant="ghost" size="sm" className="justify-start font-normal" disabled={outside(p.getValue())} onClick={() => applyPreset(p)}>{p.label}</Button>
                ))}
              </div>
            )}
            <div>
              <MonthCalendar
                mode="range"
                initialFocus
                showOutsideDays={!dualCalendar}
                numberOfMonths={dualCalendar ? 2 : 1}
                month={month}
                onMonthChange={setMonth}
                selected={{ from: draft.start ?? undefined, to: draft.end ?? undefined }}
                onSelect={() => {} /* picking is handled by day, so the second click always ends the range */}
                onDayClick={(day, modifiers) => { if (!modifiers.disabled) pickDay(day); }}
                onDayMouseEnter={(day) => setHover(day)}
                onDayMouseLeave={() => setHover(null)}
                modifiers={{ preview: preview ?? [] }}
                modifiersClassNames={{ preview: "bg-accent" }}
                disabled={[...(minDate ? [{ before: minDate }] : []), ...(maxDate ? [{ after: maxDate }] : [])]}
                fromDate={minDate}
                toDate={maxDate}
              />
              {enableTime && (
                <div className="space-y-2 border-t p-3">
                  <div className="flex flex-wrap gap-3">
                    <div className="space-y-1 text-xs text-muted-foreground"><div aria-hidden="true">Start time</div><TimePicker aria-label="Start time" value={startTime} disabled={!draft.start} onValueChange={(t) => pickTime("start", t)} /></div>
                    <div className="space-y-1 text-xs text-muted-foreground"><div aria-hidden="true">End time</div><TimePicker aria-label="End time" value={endTime} disabled={!draft.end} aria-invalid={backwards} onValueChange={(t) => pickTime("end", t)} /></div>
                  </div>
                  {backwards && <p role="alert" className="text-xs text-destructive dark:text-red-400">The end is before the start.</p>}
                </div>
              )}
              <div className="flex items-center justify-between gap-2 border-t p-2">
                <span role="status" className="px-1 text-xs text-muted-foreground">{draft.start && !draft.end ? "Now pick the end date" : ""}</span>
                <span className="flex gap-1">
                  {!hideClear && (current.start || draft.start) && <Button type="button" variant="ghost" size="sm" onClick={() => { setDraft(EMPTY_RANGE); commit(EMPTY_RANGE); change(false); }}>Clear</Button>}
                  {enableTime && <Button type="button" size="sm" onClick={() => change(false)}>Done</Button>}
                </span>
              </div>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    );
  },
);
DateRangePicker.displayName = "DateRangePicker";


