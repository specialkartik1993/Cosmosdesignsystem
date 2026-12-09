import { motion } from 'motion/react';
import { useState, useMemo } from 'react';
import { NavLink } from 'react-router';
import {
  Check, Copy, Package, Palette, ArrowRight, Cpu, FileCode2, Info,
  Rocket, CheckCircle2, AlertTriangle, Wrench, Download, Layers,
} from 'lucide-react';

/* ================================================================ */
/*  REUSABLE CODE BLOCK                                              */
/* ================================================================ */
function CodeBlock({ code, language = 'bash', filename }: { code: string; language?: string; filename?: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Simple syntax highlighting
  const highlighted = useMemo(() => {
    if (language === 'bash') {
      return code.split('\n').map((line, i) => {
        if (line.startsWith('#')) return <span key={i} className="text-white/60">{line}{'\n'}</span>;
        if (line.startsWith('npm') || line.startsWith('yarn') || line.startsWith('pnpm') || line.startsWith('bun'))
          return <span key={i}><span className="text-violet-400">{line.split(' ')[0]}</span>{' '}<span className="text-emerald-400">{line.split(' ').slice(1).join(' ')}</span>{'\n'}</span>;
        return <span key={i} className="text-emerald-400">{line}{'\n'}</span>;
      });
    }
    if (language === 'tsx' || language === 'typescript' || language === 'ts') {
      return code.split('\n').map((line, i) => {
        const trimmed = line.trim();
        if (trimmed.startsWith('//')) return <span key={i} className="text-white/60">{line}{'\n'}</span>;
        if (trimmed.startsWith('import ') || trimmed.startsWith('export '))
          return <span key={i}><span className="text-violet-400">{trimmed.startsWith('import') ? 'import' : 'export'}</span><span className="text-sky-300">{line.replace(/^(\s*)(import|export)/, '$1')}</span>{'\n'}</span>;
        return <span key={i} className="text-emerald-400">{line}{'\n'}</span>;
      });
    }
    if (language === 'json') {
      return code.split('\n').map((line, i) => {
        const keyMatch = line.match(/^(\s*)"([^"]+)":/);
        if (keyMatch) {
          const rest = line.slice(keyMatch[0].length);
          return <span key={i}>{keyMatch[1]}<span className="text-violet-400">"{keyMatch[2]}"</span>:<span className="text-emerald-400">{rest}</span>{'\n'}</span>;
        }
        return <span key={i} className="text-emerald-400">{line}{'\n'}</span>;
      });
    }
    return <span className="text-emerald-400">{code}</span>;
  }, [code, language]);

  return (
    <div className="relative group rounded-xl bg-[#0a0a12] border border-white/[0.06] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06] bg-white/[0.02]">
        <div className="flex items-center gap-2">
          {filename && <FileCode2 className="w-3.5 h-3.5 text-white/60" />}
          <span className="text-[11px] text-white/70 uppercase tracking-wider" style={{ fontWeight: 500 }}>
            {filename || language}
          </span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[11px] text-white/70 hover:text-white transition-colors cursor-pointer"
        >
          {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px] leading-relaxed font-mono">
        <code>{highlighted}</code>
      </pre>
    </div>
  );
}

/* ================================================================ */
/*  SECTION WRAPPER                                                  */
/* ================================================================ */
function Section({
  id, icon: Icon, title, subtitle, children, delay = 0
}: {
  id: string;
  icon: any;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.5, delay }}
      className="scroll-mt-24"
      data-ai-section={id}
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="w-9 h-9 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Icon className="w-4.5 h-4.5 text-primary" />
        </div>
        <div>
          <h2 className="text-[18px] tracking-tight" style={{ fontWeight: 650 }}>{title}</h2>
          {subtitle && <p className="text-[14px] text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="pl-12">{children}</div>
    </motion.section>
  );
}

/* ================================================================ */
/*  INFO / WARNING CALLOUTS                                          */
/* ================================================================ */
function Callout({ type = 'info', children }: { type?: 'info' | 'warning' | 'success'; children: React.ReactNode }) {
  const styles = {
    info: { bg: 'bg-sky-500/5', border: 'border-sky-500/20', icon: Info, color: 'text-sky-400' },
    warning: { bg: 'bg-amber-500/5', border: 'border-amber-500/20', icon: AlertTriangle, color: 'text-amber-400' },
    success: { bg: 'bg-emerald-500/5', border: 'border-emerald-500/20', icon: CheckCircle2, color: 'text-emerald-400' },
  }[type];
  const Icon = styles.icon;
  return (
    <div className={`flex gap-3 p-4 rounded-xl ${styles.bg} border ${styles.border}`}>
      <Icon className={`w-4 h-4 ${styles.color} flex-shrink-0 mt-0.5`} />
      <div className="text-[13px] text-muted-foreground leading-relaxed">{children}</div>
    </div>
  );
}

export function Installation() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12" data-ai-page="installation">
      <header className="mb-12">
        <div className="flex items-center gap-2 mb-3">
          <Package className="w-5 h-5 text-primary" />
          <span className="text-[12px] uppercase tracking-wider text-muted-foreground" style={{ fontWeight: 600 }}>Getting started</span>
        </div>
        <h1 className="text-[32px] tracking-tight" style={{ fontWeight: 700 }}>Installation</h1>
        <p className="text-[15px] text-muted-foreground mt-2 max-w-2xl">
          Install <code className="text-foreground">@cosmos-ds/react</code>, point Tailwind at it, and import components.
          It takes a few minutes in any React 18 or 19 project that uses Tailwind CSS v4.
        </p>
      </header>

      <div className="space-y-14">
        <Section id="install" icon={Download} title="1. Install the package">
          <CodeBlock language="bash" code={`npm install @cosmos-ds/react
# or: pnpm add @cosmos-ds/react
# or: yarn add @cosmos-ds/react
# or: bun add @cosmos-ds/react`} />
          <div className="mt-4">
            <Callout type="info">
              Requirements: <code>react</code> and <code>react-dom</code> 18 or 19, and <code>tailwindcss</code> v4 (the components are styled with Tailwind utility classes).
              Radix UI, <code>lucide-react</code>, <code>motion</code>, <code>recharts</code> and the other libraries the components use are installed for you as dependencies.
            </Callout>
          </div>
        </Section>

        <Section id="styles" icon={Palette} title="2. Add the styles" subtitle="One CSS file: Tailwind, the Cosmos tokens, and a @source line so Tailwind generates the classes the components use.">
          <CodeBlock language="css" filename="src/index.css" code={`@import "tailwindcss";
@import "@cosmos-ds/react/styles.css";
@source "../node_modules/@cosmos-ds/react/dist";`} />
          <div className="mt-4 space-y-3">
            <Callout type="warning">
              Without the <code>@source</code> line Tailwind never sees the package&apos;s class names, and components render unstyled. Adjust the path so it points at
              <code> node_modules/@cosmos-ds/react/dist</code> relative to the CSS file (in a monorepo it may be higher up).
            </Callout>
            <p className="text-[13px] text-muted-foreground">Then import that CSS file once at your app entry point, for example <code>import &quot;./index.css&quot;</code> in <code>main.tsx</code>.</p>
          </div>
        </Section>

        <Section id="use" icon={Rocket} title="3. Use components">
          <CodeBlock language="tsx" filename="App.tsx" code={`import { Button, Badge, Card, CardHeader, CardTitle, CardContent } from "@cosmos-ds/react";

export default function App() {
  return (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Hello Cosmos <Badge variant="success">New</Badge></CardTitle>
      </CardHeader>
      <CardContent>
        <Button loading={false}>Launch</Button>
      </CardContent>
    </Card>
  );
}`} />
          <p className="text-[13px] text-muted-foreground mt-4">
            Every component also has a deep import for smaller bundles, for example <code>import {'{'} Button {'}'} from &quot;@cosmos-ds/react/button&quot;</code>.
            There is no provider to add; components work as soon as the stylesheet is loaded.
          </p>
        </Section>

        <Section id="dark-mode" icon={Layers} title="Dark mode and theming">
          <p className="text-[13px] text-muted-foreground mb-3">
            Dark mode is a <code>dark</code> class on the <code>&lt;html&gt;</code> element. Use whatever toggles it in your app; <code>next-themes</code> works out of the box.
            All colours are CSS variables, so overriding tokens re-themes every component:
          </p>
          <CodeBlock language="css" code={`:root {
  --primary: #0f766e;
  --primary-foreground: #ffffff;
}
.dark {
  --primary: #5eead4;
  --primary-foreground: #042f2e;
}`} />
          <div className="mt-4">
            <Callout type="info">Pick colours that keep text at a 4.5:1 contrast ratio. The <NavLink to="/accessibility" className="text-primary underline">accessibility page</NavLink> has a contrast checker.</Callout>
          </div>
        </Section>

        <Section id="ai" icon={Cpu} title="Use it with AI tools" subtitle="The package ships files that describe every component to coding assistants and agents.">
          <CodeBlock language="bash" code={`node_modules/@cosmos-ds/react/llms-full.txt   # every component, variants, when to use, examples
node_modules/@cosmos-ds/react/llms.txt        # short index and rules
node_modules/@cosmos-ds/react/registry.json   # same data as JSON`} />
          <p className="text-[13px] text-muted-foreground mt-4">
            Point your assistant at <code>llms-full.txt</code> (or paste it into <code>AGENTS.md</code>, <code>CLAUDE.md</code> or Cursor rules).
            For agents that can call tools or render UI, see <NavLink to="/ai-agents" className="text-primary underline">AI &amp; Agents</NavLink>.
          </p>
        </Section>

        <Section id="typescript" icon={FileCode2} title="TypeScript">
          <p className="text-[13px] text-muted-foreground mb-3">
            Declarations ship with the package. Component props come from the component itself, so use <code>React.ComponentProps</code> instead of importing separate prop types:
          </p>
          <CodeBlock language="tsx" code={`import type * as React from "react";
import { Button } from "@cosmos-ds/react";

type ButtonProps = React.ComponentProps<typeof Button>;`} />
        </Section>

        <Section id="troubleshooting" icon={Wrench} title="Troubleshooting">
          <ul className="space-y-3 text-[13px] text-muted-foreground list-disc pl-5">
            <li><strong className="text-foreground">Components are unstyled.</strong> The <code>@source</code> path is wrong or missing. Check it resolves to <code>node_modules/@cosmos-ds/react/dist</code>.</li>
            <li><strong className="text-foreground">Colours are missing.</strong> Import <code>@cosmos-ds/react/styles.css</code> after <code>tailwindcss</code>, in the same CSS file as the <code>@source</code> line.</li>
            <li><strong className="text-foreground">Toasts show the wrong theme.</strong> <code>Toaster</code> reads the theme through <code>next-themes</code>. Wrap your app in its <code>ThemeProvider</code> or pass a <code>theme</code> prop.</li>
            <li><strong className="text-foreground">react-hook-form <code>register()</code> does not focus fields.</strong> Update to 1.2.0 or later; refs are forwarded on React 18 as well as 19.</li>
            <li><strong className="text-foreground">Tailwind v3.</strong> Not supported. The tokens and utilities target Tailwind v4.</li>
          </ul>
        </Section>
      </div>

      <footer className="mt-14 flex flex-wrap gap-4 text-[13px]">
        <NavLink to="/components/button" className="inline-flex items-center gap-1 text-primary hover:underline">Browse components <ArrowRight className="w-3.5 h-3.5" /></NavLink>
        <NavLink to="/theming" className="inline-flex items-center gap-1 text-primary hover:underline">Theming guide <ArrowRight className="w-3.5 h-3.5" /></NavLink>
        <NavLink to="/ai-agents" className="inline-flex items-center gap-1 text-primary hover:underline">AI &amp; Agents <ArrowRight className="w-3.5 h-3.5" /></NavLink>
      </footer>
    </div>
  );
}
