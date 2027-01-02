# Changelog

All notable changes to `@cosmos-ds/react` are documented here. This project follows [Semantic Versioning](https://semver.org/).

## 1.5.1

Documentation only. The components, types and styles are the same as 1.5.0.

### Changed

- The package README opens with the Cosmos brand story and the new logo.

## 1.5.0

Sixteen new components for agent interfaces, forms and data, and themes you can use outside the docs site.

### Changed

- `RichTextEditorProps` no longer has `enableMentions` and `enableTags`, which never did anything. This is the only type removed.
- `RichTextEditorContent` passes sanitized HTML to `onChange`, and an empty string when nothing is left. It no longer uses the `prose` classes.
- Empty cells sort last, and `null` or `undefined` no longer match a search for "null" or "undefined" in the `useDataTable*` hooks.

### Added

- **Cosmic AI:** `ToolCall` (status, arguments, result and timing), `Reasoning` (opens while streaming, then collapses), `ApprovalCard` (approve or deny an agent's action, with risk, details and a diff), `Citation` and `CitationList` (only http and https links are rendered), `PromptSuggestions`, `AttachmentChip`.
- **Forms:** `Field` (label, hint and error without a form library), `DatePicker`, `TimePicker` (12 or 24 hour display, always a 24-hour value), `MultiSelect` (set `creatable` for tags), `ColorPicker` (with an optional contrast check). The pickers take a `name` and work in a plain HTML form.
- **DataTable:** search, sorting, pagination and a column menu, with opt-in selection, filters, pinning, resizing, inline editing, row details, heatmap and totals. Earlier versions exported only its parts and hooks; the same goes for the next three.
- **DateRangePicker:** calendar and shortcuts, one or two months, optional times, limits and form names.
- **FileUpload:** type, size and count checks that also apply to dropped files, and real uploads through `onUpload` with progress, retry and cancel. `matchesAccept` is exported too.
- **RichTextEditor:** working formatting, links, Markdown-style typing shortcuts, preview and full screen.
- **ThemeProvider** and `useCosmosTheme`: ten built-in colour themes (Cosmos and the nine 2027 palettes) or your own tokens, optional dark-mode handling and storage. Text on primary and accent meets WCAG AA in both modes.

### Fixed

- `RichTextEditorContent` no longer moves the caret to the start while typing in controlled use.
- `formatDate(date, "iso")` and `formatShortDate("YYYY-MM-DD")` no longer shift by a day in some time zones, and `daysDifference` is right across clock changes.
- The `FileUpload` parts work with a keyboard, show remove and retry on touch screens, and have a visible border in light mode. Choosing the same file twice works. `useFileUpload().retryFile` restarts its simulated upload.
- `DataTableInlineEditor` no longer saves after Escape or saves twice after Enter. `useDataTablePagination` stays in range when the list shrinks.
- Buttons inside these parts no longer submit a surrounding form.
- `outline-destructive` on **Badge** and **Button** now meets WCAG AA in dark mode.

## 1.4.0

More variants and sizes across atoms, molecules and organisms. All additions are optional props with unchanged defaults; no breaking changes.

### Changed

- `Input` and `PasswordInput` `size` now takes `sm | md | lg | xl` instead of the native numeric HTML `size`. Code that passed a number (for example `size={20}`) must move that to a `width` class or `style`. This is the only type-level change.

### Added

- **Button:** variants `tonal`, `info`, `dark`, `gradient`, `glass`, `outline-primary`, `outline-destructive`; sizes `2xl`, `icon-xs`, `icon-sm`, `icon-lg`, `icon-xl`.
- **Badge:** variants `muted`, `success-solid`, `warning-solid`, `info-solid`, `outline-success`, `outline-warning`, `outline-info`, `outline-destructive`, `gradient`; size `xl`.
- **Input / PasswordInput:** `variant` (`default`, `filled`, `ghost`, `underline`), `size` (`sm`, `md`, `lg`, `xl`) and `shape` (`default`, `pill`). `size` is now the design-system size rather than the native numeric attribute.
- **Progress:** `variant` (`default`, `success`, `warning`, `destructive`, `info`, `gradient`) and `size` (`xs` to `xl`).
- **Switch, Checkbox:** `size` (`sm`, `md`, `lg`, `xl`).
- **Avatar:** `size` (`xs` to `2xl`), `shape` (`circle`, `rounded`, `square`) and `ring`.
- **Alert:** variants `success`, `warning`, `info`, `primary`, `muted`, `outline`, `accent`.
- **Card:** `variant` (`default`, `outline`, `elevated`, `filled`, `ghost`, `glass`, `gradient`, `interactive`) and `radius`.
- **Tabs:** `TabsList` takes `variant` (`default`, `line`, `pills`, `outline`, `solid`) and `size`.
- **Table:** `variant` (`default`, `striped`, `bordered`, `grid`, `ghost`), `density` and `stickyHeader`.
- **PricingCard:** `variant` and `align`. **PageHeader:** `size`, `align` and `divider`. **FeatureGrid:** 1, 5 and 6 columns; **FeatureItem:** `variant` (`default`, `card`, `inline`, `centered`).

### Docs and tooling (not part of the package)

- A2UI: the docs-app and `@cosmos-ds/mcp` validators now share one structural checker. New checks: orphan components, cycles, table row length, out-of-range Progress and Stepper values, Select values not in options, empty labels, Modal without a title and unbound `@path` values. The MCP validator no longer reports false `unknown_property` warnings on basic-catalog components. `Modal` accepts a `title`, and `ChoicePicker` option ids are unique per picker.
- A2UI catalog grows from 31 to 33 components: `Image` (alt text required, only https, same-origin and raster data URLs load) and `Icon` (the 60 basic icon names, mapped to Lucide, decorative). Button gains `tone` and `size`; Card, Tabs, Table, Badge, Progress and Avatar gain `variant`, `size`, `shape` or `density`; Modal gains `title`. Documented counts are now derived from the catalog and a test checks that the catalog, public, MCP and registry copies match.
- Nine new colour themes for 2027 (Cocoa Clay, Digital Lavender, Aurora Mint, Solar Flare, Deep Ocean, Matcha Sage, Berry Neon, Ink & Gold, Rosewood). Each primary passes WCAG AA with white text.
- Seven new font pairings, bundled locally: Geist, Bricolage Grotesque + Onest, Instrument Serif + Sans, Fraunces + Figtree, Schibsted Grotesk + Newsreader, Red Hat Display + Albert Sans, Onest + Geist Mono.
- Ten new icon categories (the Icons page now lists 933 unique icons): AI, Productivity, Security, Social, Sustainability, Education, Home, Sports, Gaming and Arrows.

## 1.3.0

Fixes to published types, one new accessibility option, and a wider, tested A2UI catalog. No breaking changes.

### Fixed

- `Accordion` and `Calendar` lost their union props in the published type declarations, so `collapsible`, `onSelect` and the `mode`-specific props were rejected by TypeScript. The wrappers now use `ComponentPropsWithoutRef`.

### Added

- `AccordionTrigger` accepts `headingLevel` (2 to 6, default 3) so each trigger sits at the right place in the page's heading outline.

### Docs and tooling (not part of the package)

- The A2UI catalog grows from 21 to 31 components: `Switch`, `Textarea`, `Select`, `Avatar`, `Tag`, `Link`, `Skeleton`, `Breadcrumb`, `Accordion`, `Table`. It is still experimental and lives in the docs app.
- An evaluation set of 12 prompts with reference surfaces is validated, rendered and checked with axe in CI. Setting `ANTHROPIC_API_KEY` runs the same prompts against a live model.
- CI checks gzip size budgets for key entry points, type-checks the docs site and reports test coverage.
- The docs site bundles its fonts instead of loading them from Google.
- `@cosmos-ds/mcp` 0.1.0 is published.

## 1.2.0

A large expansion of the component set, new variants, and a machine-readable layer so AI coding tools can use the library correctly.

### Added: new components (21)

- **Atoms:** `Kbd` / `KbdGroup`, `Spinner`, `Heading`, `Text`, `InlineCode`, `Blockquote` (typography), `TextLink`, `IconButton` (accessible `label` is required).
- **Molecules:** `Stat` / `StatGroup`, `EmptyState`, `Stepper`, `Rating`, `ButtonGroup`, `SegmentedControl`, `NumberInput`, `PasswordInput`, `CopyButton`, `Banner`, `Combobox`.
- **Organisms:** `PageHeader`, `PricingCard`, `FeatureGrid` / `FeatureItem`, `DescriptionList`.
- Every new component has a deep import (for example `@cosmos-ds/react/stepper`) and tests.

### Added: variants

- `Button`: variants `success`, `warning`, `soft`; sizes `xs`, `xl`; a `loading` prop that shows a spinner, disables the button and sets `aria-busy`.
- `Badge`: variants `success`, `warning`, `info`, `soft`; a `size` prop (`sm`, `md`, `lg`).

### Added: AI-friendly design system

- `registry.json`: structured index of all components (category, exports, import path, variants, when to use, example), generated from the source so it cannot drift.
- `llms.txt` and `llms-full.txt`: the same content as plain text following the llms.txt convention. Available from the package (`@cosmos-ds/react/llms-full.txt`) and the docs site.
- A set of explicit rules for generated code (semantic tokens, accessible names, heading order, `variant` over `className`).
- `pnpm registry` regenerates these files and CI runs `pnpm registry:check` so they stay in sync.

### Added: agent-generated UI (A2UI) and MCP (experimental, in the docs app and `packages/cosmos-mcp`)

- A Cosmos catalog for [A2UI](https://github.com/a2ui-project/a2ui) v1.0 with 21 components: the basic layout and input components rendered with Cosmos, plus `Heading`, `Banner`, `Stat`, `Badge`, `Progress`, `Spinner`, `Stepper` and `EmptyState`. The published catalog document is generated from the renderer's schemas.
- `validateA2uiMessages` returns fixable issue codes (unknown component, missing required prop, dangling child, skipped heading level, icon-only button) for a model repair loop, and `createStreamParser` assembles streamed JSON Lines.
- A2UI Playground page (`/ai/a2ui`): edit, replay as a stream, or generate with a model using your own API key.
- `@cosmos-ds/mcp` (0.1.0, not yet published): an MCP server with `list_components`, `get_component`, `search_components`, `get_design_rules`, `get_a2ui_catalog` and `validate_a2ui`.

### Changed: accessibility

- `Button` default hover is now `bg-primary/95` so hover text keeps 4.5:1 contrast.
- Light theme: darker `--primary`, `--destructive` and `--muted-foreground` so text and buttons meet WCAG AA contrast.
- Icon-only controls and slider thumbs now expose accessible names; `CardTitle` renders an `h3`.
- Note for upgraders: the light primary is now `#5558e3` (was `#6366f1`) and `CardTitle` is an `h3` (was `h4`).

## 1.1.0

First public release.

- 70+ components across atoms, molecules, organisms, enterprise, interaction and AI categories.
- Light and dark themes driven by CSS variables in `styles.css`.
- ESM and CommonJS builds with TypeScript declarations, plus a deep import for every component (for example `@cosmos-ds/react/button`).
- `CosmicAIIcon` is now part of the package (`@cosmos-ds/react/CosmicAIIcon`).
- Declared `motion`, `next-themes` and `react-hook-form` as dependencies; they were imported but missing before.
- Components now forward `ref` on React 18 as well as 19. Previously `ref` was silently dropped on React 18 for most components (for example `Input`, `Card`, `Checkbox`), which broke integrations such as react-hook-form's `register()`.
- Fixed duplicate type exports and several type errors so declaration files build cleanly.
