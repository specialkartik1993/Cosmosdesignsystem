import { motion } from 'motion/react';
import { NavLink } from 'react-router';
import {
  ChevronRight, Sparkles, Bug, Zap, Plus, ArrowRight,
  CheckCircle2, Package, GitBranch, Tag, Clock, Wrench,
  Palette, Accessibility, Play, Code2, Shield, Eye, Layers, AlertTriangle
} from 'lucide-react';

interface ChangelogEntry {
  version: string;
  date: string;
  title: string;
  description: string;
  type: 'major' | 'minor' | 'patch';
  highlights: { icon: any; text: string; type: 'feature' | 'fix' | 'improvement' | 'breaking' }[];
}

const changelog: ChangelogEntry[] = [
  {
    version: '1.5.1',
    date: 'January 2027',
    title: 'A new logo and story',
    description: 'Documentation only. The components, types and styles are the same as 1.5.0.',
    type: 'patch',
    highlights: [
      { icon: Sparkles, text: 'The package README opens with the Cosmos brand story and the new logo', type: 'improvement' },
    ],
  },
  {
    version: '1.5.0',
    date: 'January 2027',
    title: 'Agent, form and data components, and themes in the package',
    description: 'Sixteen components you could not import before. One type-level change: two RichTextEditor props that never did anything are gone.',
    type: 'minor',
    highlights: [
      { icon: Sparkles, text: 'Cosmic AI: ToolCall, Reasoning, ApprovalCard, Citation, PromptSuggestions and AttachmentChip', type: 'feature' },
      { icon: Plus, text: 'Forms: Field, DatePicker, TimePicker, MultiSelect and ColorPicker', type: 'feature' },
      { icon: Layers, text: 'DataTable, DateRangePicker, FileUpload and RichTextEditor are now complete components, not only parts and hooks', type: 'feature' },
      { icon: Palette, text: 'ThemeProvider and useCosmosTheme: ten colour themes or your own tokens', type: 'feature' },
      { icon: Wrench, text: 'RichTextEditorContent keeps the cursor in place while typing, and date helpers no longer shift by a day in some time zones', type: 'fix' },
      { icon: Accessibility, text: 'The upload parts work with a keyboard, and outline-destructive meets WCAG AA in dark mode', type: 'fix' },
      { icon: AlertTriangle, text: 'RichTextEditorProps no longer has enableMentions and enableTags; remove them if you typed against it', type: 'breaking' },
    ],
  },
  {
    version: '1.4.0',
    date: 'December 2026',
    title: 'More variants, 2027 themes and a shared A2UI validator',
    description: 'One type-level change: Input size now takes sm, md, lg or xl instead of the native number. Everything else is additive.',
    type: 'minor',
    highlights: [
      { icon: Layers, text: 'New variants and sizes on Button, Badge, Input, Progress, Switch, Checkbox, Avatar, Alert, Card, Tabs, Table, PricingCard, PageHeader and FeatureGrid', type: 'feature' },
      { icon: Palette, text: 'Nine 2027 colour themes (every primary passes WCAG AA), seven new font pairings and ten new icon categories in the docs', type: 'feature' },
      { icon: Code2, text: 'A2UI catalog grows to 33 components: Image, Icon, plus Modal title and new tone and variant props', type: 'feature' },
      { icon: Shield, text: 'One shared A2UI validator in the docs app and @cosmos-ds/mcp: orphans, cycles, table rows, ranges, empty labels and unbound data are now caught', type: 'improvement' },
      { icon: Wrench, text: 'A2UI ChoicePicker option ids are unique per picker, so labels no longer toggle another group', type: 'fix' },
      { icon: AlertTriangle, text: 'Input and PasswordInput size is now sm | md | lg | xl; move any numeric size to a width class', type: 'breaking' },
    ],
  },
  {
    version: '1.3.0',
    date: 'December 2026',
    title: 'Type fixes and a wider, tested A2UI catalog',
    description: 'No breaking changes. The published types for Accordion and Calendar are corrected, AccordionTrigger can set its heading level, and the A2UI catalog grows to 31 components with an evaluation set.',
    type: 'minor',
    highlights: [
      { icon: Wrench, text: 'Accordion and Calendar accept collapsible, onSelect and mode-specific props in TypeScript again', type: 'fix' },
      { icon: Accessibility, text: 'AccordionTrigger headingLevel (2 to 6) keeps the heading outline in order', type: 'feature' },
      { icon: Code2, text: 'A2UI catalog: Switch, Textarea, Select, Avatar, Tag, Link, Skeleton, Breadcrumb, Accordion, Table (31 components, experimental)', type: 'feature' },
      { icon: Code2, text: '12-prompt evaluation set: every reference surface validates, renders and passes axe in CI', type: 'improvement' },
      { icon: Package, text: 'Size budgets for key entry points, site type-check and coverage report in CI', type: 'improvement' },
      { icon: Shield, text: 'Fonts are bundled with the docs site; nothing is requested from Google', type: 'improvement' },
      { icon: Package, text: '@cosmos-ds/mcp 0.1.0 is on npm', type: 'feature' },
    ],
  },
  {
    version: '1.2.0',
    date: 'December 2026',
    title: '21 new components, new variants and an AI-ready registry',
    description: 'The component set grows to 87. Button and Badge gain variants, and the library ships machine-readable files so AI tools can use it. An experimental A2UI catalog and an MCP server let agents render and validate UI.',
    type: 'minor',
    highlights: [
      { icon: Plus, text: 'Atoms: Kbd, Spinner, Heading, Text, InlineCode, Blockquote, TextLink, IconButton', type: 'feature' },
      { icon: Plus, text: 'Molecules: Stat, EmptyState, Stepper, Rating, ButtonGroup, SegmentedControl, NumberInput, PasswordInput, CopyButton, Banner, Combobox', type: 'feature' },
      { icon: Plus, text: 'Organisms: PageHeader, PricingCard, FeatureGrid, DescriptionList', type: 'feature' },
      { icon: Sparkles, text: 'Button: success, warning and soft variants, xs and xl sizes, and a loading state', type: 'feature' },
      { icon: Sparkles, text: 'Badge: success, warning, info and soft variants and sm, md, lg sizes', type: 'feature' },
      { icon: Code2, text: 'registry.json, llms.txt and llms-full.txt, generated from the source and checked in CI', type: 'feature' },
      { icon: Code2, text: 'Experimental A2UI catalog (21 components), validator, streaming parser and playground', type: 'feature' },
      { icon: Code2, text: '@cosmos-ds/mcp server: list, search, read and validate (published separately in December 2026)', type: 'feature' },
      { icon: Accessibility, text: 'Light theme meets WCAG AA contrast. Icon-only controls and slider thumbs have accessible names', type: 'improvement' },
      { icon: Shield, text: 'RichTextEditor sanitizes HTML and pasted content; chart styles reject unsafe CSS values', type: 'fix' },
      { icon: Palette, text: 'Light primary is now #5558e3 (was #6366f1). CardTitle renders an h3 (was h4)', type: 'breaking' },
    ],
  },
  {
    version: '1.1.0',
    date: 'December 2026',
    title: 'First npm release',
    description: 'The documentation site and the component source became the publishable @cosmos-ds/react package.',
    type: 'minor',
    highlights: [
      { icon: Package, text: '@cosmos-ds/react on npm with ESM and CommonJS builds, types, and a deep import for every component', type: 'feature' },
      { icon: Palette, text: 'Light and dark themes from CSS variables in styles.css', type: 'feature' },
      { icon: Wrench, text: 'Components forward ref on React 18 as well as 19 (Input, Card and Checkbox previously dropped it)', type: 'fix' },
      { icon: Wrench, text: 'Declared motion, next-themes and react-hook-form as dependencies; they were imported but missing', type: 'fix' },
      { icon: Wrench, text: 'Fixed duplicate type exports and type errors so declaration files build', type: 'fix' },
    ],
  },
];

const typeColors = {
  feature: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  fix: 'bg-red-500/10 text-red-600 dark:text-red-400',
  improvement: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  breaking: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
};

const typeLabels = {
  feature: 'Feature',
  fix: 'Fix',
  improvement: 'Improvement',
  breaking: 'Breaking',
};

const versionColors = {
  major: 'bg-primary/10 text-primary border-primary/20',
  minor: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/20',
  patch: 'bg-muted text-muted-foreground border-border',
};

export function Changelog() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        {/* Breadcrumb */}
        <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground mb-4">
          <NavLink to="/" className="hover:text-foreground transition-colors">Cosmos</NavLink>
          <ChevronRight className="w-3 h-3" />
          <span className="text-foreground" style={{ fontWeight: 500 }}>Changelog</span>
        </div>

        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-[clamp(1.5rem,3vw,2rem)] tracking-tight" style={{ fontWeight: 700 }}>
                Changelog
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] bg-primary/10 text-primary" style={{ fontWeight: 600 }}>
                <Tag className="w-3 h-3 inline mr-1 -mt-0.5" />
                {changelog[0].version}
              </span>
            </div>
            <p className="text-muted-foreground text-[15px] max-w-2xl leading-relaxed">
              All notable changes to Cosmos Design System are documented here. We follow{' '}
              <a href="https://semver.org" className="text-primary underline underline-offset-2">Semantic Versioning</a>.
            </p>
          </div>
        </div>

        {/* Stats bar */}
        <div className="flex flex-wrap gap-4 mb-10 text-[12px] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5" />
            {changelog.length} npm releases
          </span>
          <span className="flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            {changelog.reduce((sum, c) => sum + c.highlights.filter(h => h.type === 'feature').length, 0)} features
          </span>
          <span className="flex items-center gap-1.5">
            <Bug className="w-3.5 h-3.5" />
            {changelog.reduce((sum, c) => sum + c.highlights.filter(h => h.type === 'fix').length, 0)} fixes
          </span>
        </div>
      </motion.div>

      {/* Timeline */}
      <div className="relative">
        <div className="absolute left-[23px] top-0 bottom-0 w-px bg-border hidden sm:block" />

        <div className="space-y-10">
          {changelog.map((entry, i) => (
            <motion.div
              key={entry.version}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.08, duration: 0.5 }}
              className="relative sm:pl-16"
            >
              {/* Timeline dot */}
              <div className="hidden sm:flex absolute left-0 top-0 w-[47px] h-[47px] rounded-2xl bg-card border-2 border-border items-center justify-center z-10">
                {entry.type === 'major' ? (
                  <Sparkles className="w-5 h-5 text-primary" />
                ) : entry.type === 'minor' ? (
                  <Plus className="w-5 h-5 text-emerald-500" />
                ) : (
                  <Wrench className="w-5 h-5 text-muted-foreground" />
                )}
              </div>

              <div className="rounded-2xl border border-border bg-card overflow-hidden">
                {/* Header */}
                <div className="px-6 py-5 border-b border-border">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className={`px-2.5 py-0.5 rounded-lg text-[13px] border ${versionColors[entry.type]}`} style={{ fontWeight: 700 }}>
                      v{entry.version}
                    </span>
                    <span className="text-[12px] text-muted-foreground flex items-center gap-1.5">
                      <Clock className="w-3 h-3" />
                      {entry.date}
                    </span>
                  </div>
                  <h2 className="text-[17px] mb-1.5" style={{ fontWeight: 700 }}>{entry.title}</h2>
                  <p className="text-[13px] text-muted-foreground leading-relaxed">{entry.description}</p>
                </div>

                {/* Changes */}
                <div className="divide-y divide-border/50">
                  {entry.highlights.map((h, j) => {
                    const Icon = h.icon;
                    return (
                      <div key={j} className="flex items-start gap-3 px-6 py-3.5 hover:bg-accent/20 transition-colors">
                        <div className="mt-0.5 w-6 h-6 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-3.5 h-3.5 text-primary" />
                        </div>
                        <span className="text-[13px] flex-1 leading-relaxed">{h.text}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] flex-shrink-0 ${typeColors[h.type]}`} style={{ fontWeight: 600 }}>
                          {typeLabels[h.type]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}