import { useState } from 'react';
import { ComponentPage, Showcase } from '../ComponentPage';
import { Field, RichTextEditor } from '../../../components/ui';

const sample = `<h2>Release notes</h2>
<p>Select some text and try the toolbar. <strong>Bold</strong>, <em>italic</em> and <code>inline code</code> all work, and so do <a href="https://github.com">links</a>.</p>
<ul><li>Start a line with a dash and a space for a list</li><li>Or two hashes and a space for a heading</li></ul>`;

const shortcuts: [string, string][] = [
  ['⌘/Ctrl B', 'Bold'], ['⌘/Ctrl I', 'Italic'], ['⌘/Ctrl U', 'Underline'],
  ['⌘/Ctrl E', 'Inline code'], ['⌘/Ctrl K', 'Link'], ['⌘/Ctrl Z', 'Undo'],
  ['## then space', 'Heading 2'], ['### then space', 'Heading 3'], ['> then space', 'Quote'],
  ['- then space', 'Bullet list'], ['1. then space', 'Numbered list'], ['← → in toolbar', 'Move between buttons'],
];

export function RichTextEditorPage() {
  const [html, setHtml] = useState(sample);
  const [comment, setComment] = useState('');
  return (
    <ComponentPage title="Rich Text Editor" description="Formatted text with headings, lists, quotes, code and links. It reads and writes sanitized HTML, and works in a plain form.">
      <Showcase title="Full editor" description="Preview, split view and full screen are opt-in." delay={0.05}
        code={`import { RichTextEditor } from '@cosmos-ds/react';

const [html, setHtml] = useState('<h2>Release notes</h2>');

<RichTextEditor
  aria-label="Release notes"
  value={html}
  onChange={setHtml}
  enableViewModes
  enableFullscreen
/>`}>
        <RichTextEditor aria-label="Release notes" value={html} onChange={setHtml} enableViewModes enableFullscreen />
      </Showcase>

      <Showcase title="In a form" description="Use a smaller toolbar for short text. The name prop adds a hidden input with the HTML." delay={0.1}
        code={`<Field label="Comment" hint="Visible to your team." error={error}>
  <RichTextEditor toolbar="minimal" name="comment" minHeight={96} maxHeight={240} />
</Field>

<RichTextEditor toolbar="compact" aria-label="Summary" enableWordCount={false} />`}>
        <div className="grid w-full items-start gap-6 md:grid-cols-2">
          <Field label="Comment" hint="Visible to your team.">
            <RichTextEditor toolbar="minimal" name="comment" minHeight={96} maxHeight={240} placeholder="Write a comment…" value={comment} onChange={setComment} />
          </Field>
          <Field label="Summary">
            <RichTextEditor toolbar="compact" minHeight={96} enableWordCount={false} defaultValue="<p>Three fixes and one new component.</p>" />
          </Field>
        </div>
      </Showcase>

      <Showcase title="Read-only and disabled" delay={0.12} code={`<RichTextEditor readOnly value={html} />
<RichTextEditor disabled value={html} />`}>
        <div className="grid w-full items-start gap-6 md:grid-cols-2">
          <RichTextEditor readOnly aria-label="Read-only example" minHeight={80} enableWordCount={false} value="<p>You can select and copy this, but not change it.</p>" />
          <RichTextEditor disabled aria-label="Disabled example" minHeight={80} enableWordCount={false} value="<p>This is disabled.</p>" />
        </div>
      </Showcase>

      <Showcase title="Keyboard" description="Typing shortcuts can be turned off with enableMarkdownShortcuts={false}." delay={0.15} code={`<RichTextEditor enableMarkdownShortcuts={false} />`}>
        <dl className="grid w-full max-w-3xl gap-x-8 gap-y-2 sm:grid-cols-2 md:grid-cols-3">
          {shortcuts.map(([keys, action]) => (
            <div key={keys} className="flex items-center justify-between gap-3 py-1 text-sm">
              <dt className="text-muted-foreground">{action}</dt>
              <dd><kbd className="rounded-md border bg-muted px-2 py-0.5 font-mono text-xs">{keys}</kbd></dd>
            </div>
          ))}
        </dl>
      </Showcase>
    </ComponentPage>
  );
}
