import { useState } from 'react';
import { ComponentPage, Showcase } from '../ComponentPage';
import { CalendarMonth, DateRangePicker, Field, daysDifference, useDateRangePicker, type DateRange } from '../../../components/ui';

const daysFromNow = (n: number) => {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
};

export function DateRangePickerPage() {
  const [range, setRange] = useState<DateRange>({ start: daysFromNow(-6), end: daysFromNow(0) });
  const inline = useDateRangePicker();
  return (
    <ComponentPage title="Date Range Picker" description="A start and end date chosen from a calendar or a shortcut, with optional times and limits.">
      <Showcase title="Report range" description="Pick a shortcut, or click a start day and then an end day. The order does not matter." delay={0.05}
        code={`import { DateRangePicker, type DateRange } from '@cosmos-ds/react';

const [range, setRange] = useState<DateRange>({ start: null, end: null });

<Field label="Report range">
  <DateRangePicker dualCalendar maxDate={new Date()} value={range} onChange={setRange} />
</Field>`}>
        <div className="space-y-3">
          <Field label="Report range">
            <DateRangePicker dualCalendar maxDate={daysFromNow(0)} value={range} onChange={setRange} />
          </Field>
          <p className="text-sm text-muted-foreground">{range.start && range.end ? `${daysDifference(range.start, range.end) + 1} days selected` : 'No range selected'}</p>
        </div>
      </Showcase>

      <Showcase title="Times, limits and forms" description="enableTime adds a start and an end time. startName and endName add hidden inputs for a plain form." delay={0.1}
        code={`<Field label="Maintenance window">
  <DateRangePicker enableTime presets={[]} minDate={new Date()} startName="from" endName="to" />
</Field>

<Field label="Trip" error={error}>
  <DateRangePicker presets={[]} minDate={new Date()} hideClear />
</Field>`}>
        <div className="grid gap-6 md:grid-cols-2">
          <Field label="Maintenance window" hint="Future dates only.">
            <DateRangePicker enableTime presets={[]} minDate={daysFromNow(0)} startName="from" endName="to" />
          </Field>
          <Field label="Trip" error="Choose your travel dates.">
            <DateRangePicker presets={[]} minDate={daysFromNow(0)} hideClear />
          </Field>
        </div>
      </Showcase>

      <Showcase title="Inline calendar" description="Build your own layout from CalendarMonth and useDateRangePicker." delay={0.15}
        code={`const { range, leftMonth, changeLeftMonth, hoverDate, setHoverDate, handleDateClick, formattedRange } = useDateRangePicker();

<CalendarMonth
  year={leftMonth.year} month={leftMonth.month}
  range={range} hoverDate={hoverDate}
  onDateClick={handleDateClick} onDateHover={setHoverDate}
  onMonthChange={changeLeftMonth}
/>
<p>{formattedRange}</p>`}>
        <div className="w-full max-w-xs space-y-3 rounded-lg border bg-card p-4">
          <CalendarMonth year={inline.leftMonth.year} month={inline.leftMonth.month} range={inline.range} hoverDate={inline.hoverDate}
            onDateClick={inline.handleDateClick} onDateHover={inline.setHoverDate} onMonthChange={inline.changeLeftMonth} />
          <p className="text-sm text-muted-foreground">{inline.formattedRange}</p>
        </div>
      </Showcase>
    </ComponentPage>
  );
}
