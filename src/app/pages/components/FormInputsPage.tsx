import { useState } from 'react';
import { ComponentPage, Showcase } from './ComponentPage';
import { ColorPicker, DatePicker, Field, Input, MultiSelect, Text, TimePicker } from '../../components/ui';

const topics = [
  { value: 'ai', label: 'AI' }, { value: 'forms', label: 'Forms' }, { value: 'charts', label: 'Charts' },
  { value: 'motion', label: 'Motion' }, { value: 'theming', label: 'Theming' },
];

export function FormInputsPage() {
  const [email, setEmail] = useState('not-an-email');
  const [time, setTime] = useState<string | null>('09:30');
  return (
    <ComponentPage title="Form Inputs" description="Dates, times, tags and colours, plus a Field wrapper that handles labels, hints and errors without a form library." badge="New"
      imports={['Field', 'DatePicker', 'TimePicker', 'MultiSelect', 'ColorPicker']}>
      <Showcase title="Field" description="Ties the label, hint and error to one control. With react-hook-form, keep using Form and FormField."
        code={`<Field label="Email" hint="Used for receipts only." error={error} required>
  <Input type="email" value={email} onChange={onChange} />
</Field>`}>
        <div className="w-full max-w-sm">
          <Field label="Email" hint="Used for receipts only." required error={/^\S+@\S+\.\S+$/.test(email) ? undefined : 'Enter an address like name@example.com.'}>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
        </div>
      </Showcase>

      <Showcase title="DatePicker" description="One date, with limits and blocked days. Submits YYYY-MM-DD in the person's own time zone."
        code={`<Field label="Due date" hint="Weekdays only.">
  <DatePicker name="due" min={new Date()} disabledDays={{ dayOfWeek: [0, 6] }} />
</Field>`}>
        <Field label="Due date" hint="Weekdays only, from today."><DatePicker min={new Date()} disabledDays={{ dayOfWeek: [0, 6] }} /></Field>
      </Showcase>

      <Showcase title="TimePicker" description="Type the digits, or use the arrow keys on each part. The value is always 24-hour HH:mm."
        code={`<Field label="Start time">
  <TimePicker hourCycle={12} minuteStep={15} value={time} onValueChange={setTime} />
</Field>
<Field label="End time"><TimePicker /></Field>`}>
        <div className="flex flex-wrap items-start gap-6">
          <Field label="Start time" hint={`Value: ${time ?? 'empty'}`}><TimePicker hourCycle={12} minuteStep={15} value={time} onValueChange={setTime} /></Field>
          <Field label="End time" optional><TimePicker /></Field>
        </div>
      </Showcase>

      <Showcase title="MultiSelect" description="Searchable, with removable chips and an optional limit. Set creatable to accept new tags."
        code={`<Field label="Topics" hint="Up to 3.">
  <MultiSelect options={topics} defaultValue={["ai"]} max={3} />
</Field>
<Field label="Tags"><MultiSelect options={topics} creatable /></Field>`}>
        <div className="flex flex-wrap items-start gap-6">
          <Field label="Topics" hint="Up to 3."><MultiSelect options={topics} defaultValue={['ai', 'forms']} max={3} /></Field>
          <Field label="Tags" hint="Type to add your own."><MultiSelect options={topics} creatable placeholder="Add tags…" /></Field>
        </div>
      </Showcase>

      <Showcase title="ColorPicker" description="Presets, the system picker and a hex field. showContrast says which text colour is readable on the choice."
        code={`<Field label="Brand colour">
  <ColorPicker defaultValue="#5558e3" showContrast onValueChange={setColor} />
</Field>`}>
        <Field label="Brand colour"><ColorPicker defaultValue="#5558e3" showContrast /></Field>
      </Showcase>
      <Text variant="muted">The four pickers take a <code>name</code> and work in a plain HTML form.</Text>
    </ComponentPage>
  );
}
