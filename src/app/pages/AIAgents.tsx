import { NavLink } from 'react-router';
import { useState } from 'react';
import { Check, Copy, FileText, Cpu, Layers, Shield, ArrowRight, Terminal } from 'lucide-react';
import registry from '../../../packages/cosmos-react/registry.json';
import a2uiCatalog from '../a2ui/cosmos-catalog.json';

function Code({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="relative rounded-xl border bg-muted/40">
      <button
        type="button"
        aria-label={copied ? `${label} copied` : `Copy ${label}`}
        onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
        className="absolute right-2 top-2 rounded-md p-1.5 text-muted-foreground hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none"
      >
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      </button>
      <pre className="overflow-x-auto p-4 pr-12 text-[12px] leading-relaxed" tabIndex={0}><code>{code}</code></pre>
    </div>
  );
}

const files = [
  { name: 'llms.txt', href: '/llms.txt', desc: 'Short index and rules, following the llms.txt convention.' },
  { name: 'llms-full.txt', href: '/llms-full.txt', desc: 'Every component with exports, variants, when to use and an example.' },
  { name: 'registry.json', href: '/registry.json', desc: 'The same data as JSON, for tools that want structure.' },
  { name: 'cosmos-catalog.json', href: '/a2ui/cosmos-catalog.json', desc: 'The A2UI v1.0 catalog: which components an agent may emit and their property schemas.' },
];

const a2uiExample = `{"version":"1.0","createSurface":{"surfaceId":"s1","catalogId":"…/cosmos-catalog.json"}}
{"version":"1.0","updateComponents":{"surfaceId":"s1","components":[
  {"id":"root","component":"Column","children":["h","go"]},
  {"id":"h","component":"Heading","text":"Welcome","level":1},
  {"id":"go","component":"Button","child":"go_t","variant":"primary",
   "action":{"event":{"name":"start","context":{"name":{"@path":"/name"}}}}},
  {"id":"go_t","component":"Text","text":"Get started"}]}}`;

export function AIAgents() {
  const rules = registry.rules as string[];
  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 py-8 sm:px-6 sm:py-12" data-ai-page="ai-agents">
      <header className="space-y-3">
        <h1 className="text-[32px] font-bold tracking-tight">AI &amp; Agents</h1>
        <p className="max-w-2xl text-[15px] text-muted-foreground">
          Cosmos describes itself in formats machines can read, so coding assistants pick the right components and agents can render real, accessible
          UI without writing code. There are {registry.components.length} components in the registry.
        </p>
      </header>

      <section aria-labelledby="files" className="space-y-4">
        <h2 id="files" className="flex items-center gap-2 text-xl font-semibold"><FileText className="size-5 text-primary" aria-hidden="true" /> 1. Machine-readable docs</h2>
        <p className="text-[14px] text-muted-foreground">Generated from the source by <code>pnpm registry</code>, so they match the code. They also ship inside the npm package.</p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {files.map((f) => (
            <li key={f.name} className="rounded-xl border p-4">
              <a href={f.href} className="font-mono text-[13px] font-semibold text-primary underline-offset-4 hover:underline">{f.name}</a>
              <p className="mt-1 text-[13px] text-muted-foreground">{f.desc}</p>
            </li>
          ))}
        </ul>
        <Code label="AGENTS.md snippet" code={`## UI components\nUse @cosmos-ds/react. Read node_modules/@cosmos-ds/react/llms-full.txt before building UI.\nUse variant and size props, semantic colour tokens, and label every control.`} />
      </section>

      <section aria-labelledby="mcp" className="space-y-4">
        <h2 id="mcp" className="flex items-center gap-2 text-xl font-semibold"><Terminal className="size-5 text-primary" aria-hidden="true" /> 2. MCP server</h2>
        <p className="text-[14px] text-muted-foreground">
          <code>@cosmos-ds/mcp</code> lets any MCP client look components up and validate generated UI. Tools: <code>list_components</code>, <code>get_component</code>,
          <code> search_components</code>, <code>get_design_rules</code>, <code>get_a2ui_catalog</code>, <code>validate_a2ui</code>.
        </p>
        <Code label="MCP configuration" code={`{\n  "mcpServers": {\n    "cosmos": { "command": "npx", "args": ["-y", "@cosmos-ds/mcp"] }\n  }\n}`} />
        <p className="text-[13px] text-muted-foreground">Published as <code>@cosmos-ds/mcp</code> 0.1.0. To run from a clone instead, use <code>node packages/cosmos-mcp/bin/cosmos-mcp.mjs</code>.</p>
      </section>

      <section aria-labelledby="a2ui" className="space-y-4">
        <h2 id="a2ui" className="flex items-center gap-2 text-xl font-semibold"><Layers className="size-5 text-primary" aria-hidden="true" /> 3. A2UI: agents describe UI as data</h2>
        <p className="text-[14px] text-muted-foreground">
          <a className="text-primary underline" href="https://github.com/a2ui-project/a2ui">A2UI</a> is an open protocol where an agent sends declarative JSON and the app renders it with its own components.
          Cosmos provides a catalog and renderer: the model never ships code, only components from an allowlist, and text is never treated as HTML.
        </p>
        <Code label="A2UI messages" code={a2uiExample} />
        <ol className="list-decimal space-y-1 pl-5 text-[13px] text-muted-foreground">
          <li>The agent streams <code>createSurface</code>, <code>updateComponents</code> and <code>updateDataModel</code> messages (JSON Lines).</li>
          <li>The renderer checks each component against the catalog and draws it with Cosmos components. Values bind with <code>{'{"@path":"/name"}'}</code>.</li>
          <li>Button presses send a named action with resolved data back to the agent, which can reply with updates.</li>
          <li><code>validateA2uiMessages</code> returns fixable issue codes so the model can repair its own output.</li>
        </ol>
        <NavLink to="/ai/a2ui" className="inline-flex items-center gap-1 text-[14px] text-primary hover:underline">Open the A2UI Playground <ArrowRight className="size-4" aria-hidden="true" /></NavLink>
      </section>

      <section aria-labelledby="rules" className="space-y-4">
        <h2 id="rules" className="flex items-center gap-2 text-xl font-semibold"><Shield className="size-5 text-primary" aria-hidden="true" /> Rules generated UI follows</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-[13px] text-muted-foreground">
          {rules.map((r) => <li key={r}>{r}</li>)}
        </ul>
      </section>

      <section aria-labelledby="status" className="space-y-2">
        <h2 id="status" className="flex items-center gap-2 text-xl font-semibold"><Cpu className="size-5 text-primary" aria-hidden="true" /> Status</h2>
        <p className="text-[13px] text-muted-foreground">
          The registry and llms files are stable and ship in the package. The A2UI catalog covers {Object.keys(a2uiCatalog.components).length} of the {registry.components.length} components and is experimental; it lives in the docs app, not the npm package.
          The playground can call Claude with your own API key (kept in memory, sent only to api.anthropic.com).
        </p>
      </section>
    </div>
  );
}
