import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Banner } from '../../components/ui/banner';
import { Heading, Text, InlineCode } from '../../components/ui/typography';
import { PasswordInput } from '../../components/ui/password-input';
import { Input } from '../../components/ui/input';
import { Spinner } from '../../components/ui/spinner';
import { CosmosSurfaces, useA2ui } from '../../a2ui/useA2ui';
import { PRESETS } from '../../a2ui/presets';
import { createStreamParser, formatIssuesForAgent, validateA2uiMessages } from '../../a2ui/validate';
import { streamAnthropic } from '../../a2ui/llm';

const toJsonl = (m: unknown[]) => m.map((x) => JSON.stringify(x)).join('\n');

export function A2uiPlayground() {
  const [actions, setActions] = useState<string[]>([]);
  const { feed, reset, surfaces, processingErrors } = useA2ui((a) => setActions((p) => [JSON.stringify(a), ...p].slice(0, 20)));
  const [presetName, setPresetName] = useState(Object.keys(PRESETS)[0]);
  const [text, setText] = useState(toJsonl(PRESETS[presetName]));
  const [apiKey, setApiKey] = useState('');
  const [prompt, setPrompt] = useState('A support ticket form with a title, a priority picker and a submit button.');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const abort = useRef<AbortController | null>(null);
  // Bumped to cancel any replay in progress (a new replay, Render, a preset, generating, or leaving the page).
  const replayId = useRef(0);
  useEffect(() => () => { replayId.current++; abort.current?.abort(); }, []);

  const parsed = useMemo(() => {
    const p = createStreamParser();
    const a = p.push(text + '\n');
    return { messages: a.messages, errors: a.errors };
  }, [text]);
  const validation = useMemo(() => validateA2uiMessages(parsed.messages), [parsed]);

  const render = useCallback((messages: unknown[]) => { replayId.current++; reset(messages); }, [reset]);

  const replayAsStream = async () => {
    const id = ++replayId.current;
    reset();
    const p = createStreamParser();
    const chunks = text.match(/[\s\S]{1,40}/g) ?? [];
    for (const c of chunks) {
      await new Promise((r) => setTimeout(r, 25));
      if (replayId.current !== id) return; // cancelled by a newer replay, Render, a preset or unmount
      const { messages } = p.push(c);
      if (messages.length) feed(messages);
    }
    if (replayId.current === id) feed(p.flush().messages);
  };

  const generate = async () => {
    replayId.current++;
    setBusy(true); setStatus('Generating…'); reset();
    abort.current = new AbortController();
    try {
      const run = async (history: { role: 'user' | 'assistant'; content: string }[]) => {
        const parser = createStreamParser();
        let acc = '';
        await streamAnthropic(history, {
          apiKey, signal: abort.current!.signal,
          onText: (d) => { acc += d; const { messages } = parser.push(d); if (messages.length) feed(messages); setText(acc); },
        });
        feed(parser.flush().messages);
        return acc;
      };
      const first = await run([{ role: 'user', content: prompt }]);
      const v = validateA2uiMessages(createStreamParser().push(first + '\n').messages);
      if (!v.ok) {
        setStatus('Validation found errors, asking the model to repair…');
        reset();
        await run([{ role: 'user', content: prompt }, { role: 'assistant', content: first }, { role: 'user', content: formatIssuesForAgent(v) }]);
      }
      setStatus('Done');
    } catch (e) {
      setStatus(e instanceof DOMException && e.name === 'AbortError' ? 'Stopped' : e instanceof Error ? e.message : String(e));
    } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-6">
      <header className="space-y-2">
        <div className="flex items-center gap-2"><Heading level={1} size="h2">A2UI Playground</Heading><Badge variant="info">Experimental</Badge></div>
        <Text variant="muted">An agent describes a UI as A2UI JSON; Cosmos renders it with real, accessible components. Edit the messages, replay them as a stream, or let a model generate them.</Text>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="src" className="space-y-3">
          <Heading id="src" level={2} size="h5">Agent messages (JSON Lines)</Heading>
          <div className="flex flex-wrap items-center gap-2">
            {Object.keys(PRESETS).map((n) => (
              <Button key={n} size="sm" variant={n === presetName ? 'default' : 'outline'}
                aria-pressed={n === presetName}
                onClick={() => { setPresetName(n); setText(toJsonl(PRESETS[n])); render(PRESETS[n]); }}>{n}</Button>
            ))}
          </div>
          <textarea aria-label="A2UI messages" value={text} onChange={(e) => setText(e.target.value)} spellCheck={false}
            className="h-72 w-full rounded-md border bg-background p-3 font-mono text-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" />
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => render(parsed.messages)}>Render</Button>
            <Button variant="outline" onClick={replayAsStream}>Replay as stream</Button>
          </div>
          <div aria-live="polite" className="space-y-1 text-sm">
            {parsed.errors.map((e) => <Banner key={e} variant="danger">{e}</Banner>)}
            {validation.issues.map((i, k) => <Banner key={k} variant={i.severity === 'error' ? 'danger' : 'warning'}>{i.message}</Banner>)}
            {!parsed.errors.length && !validation.issues.length && <Banner variant="success">Valid against the Cosmos catalog.</Banner>}
          </div>

          <div className="space-y-2 rounded-lg border p-4">
            <Heading level={2} size="h5">Generate with a model</Heading>
            <Text variant="caption">Uses Claude through the Anthropic API. Your key stays in this tab&apos;s memory and is sent only to api.anthropic.com. Other models work with the same system prompt via <InlineCode>buildSystemPrompt()</InlineCode>.</Text>
            <PasswordInput aria-label="Anthropic API key" autoComplete="off" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="sk-ant-…" />
            <Input aria-label="Prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
            <div className="flex items-center gap-2">
              <Button onClick={generate} disabled={!apiKey || busy} loading={busy}>Generate UI</Button>
              {busy && <Button variant="outline" onClick={() => abort.current?.abort()}>Stop</Button>}
              {busy && <Spinner size="sm" label="Generating" />}
              <span role="status" className="text-sm text-muted-foreground">{status}</span>
            </div>
          </div>
        </section>

        <section aria-labelledby="out" className="space-y-3">
          <Heading id="out" level={2} size="h5">Rendered surface</Heading>
          <div className="min-h-64 rounded-lg border bg-card p-6">
            {surfaces.length ? <CosmosSurfaces surfaces={surfaces} /> : <Text variant="muted">Press Render to draw the messages.</Text>}
          </div>
          {processingErrors.map((e) => <Banner key={e} variant="danger">{e}</Banner>)}
          <Heading level={2} size="h6">Actions sent back to the agent</Heading>
          <ul className="space-y-1 font-mono text-xs">
            {actions.length ? actions.map((a, i) => <li key={i} className="break-all rounded bg-muted p-2">{a}</li>) : <li className="text-muted-foreground">Interact with the UI to see actions.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
