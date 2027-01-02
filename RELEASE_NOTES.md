# Release notes

Drafts for the GitHub release bodies. The full history is in `packages/cosmos-react/CHANGELOG.md`.

## @cosmos-ds/react 1.5.1 (tag `v1.5.1`)

**From particles to galaxies.** Cosmos has a new logo and a clearer story, and the package README now opens with both.

Documentation only: the components, types and styles are the same as 1.5.0, so there is nothing to change in your code.

```bash
npm install @cosmos-ds/react@1.5.1
```

Full changelog: [`packages/cosmos-react/CHANGELOG.md`](https://github.com/specialkartik1993/Cosmosdesignsystem/blob/main/packages/cosmos-react/CHANGELOG.md)

## @cosmos-ds/mcp 0.2.2 (tag `mcp-v0.2.2`)

**One universe for people and agents.** The README opens with the Cosmos brand story and the new logo.

The bundled registry now reports `@cosmos-ds/react` 1.5.1. The tools and the 99 component entries are unchanged.

```bash
npx @cosmos-ds/mcp@0.2.2
```

## @cosmos-ds/react 1.5.0 (tag `v1.5.0`)

Sixteen components you could not import before, for agent interfaces, forms and data, plus colour themes you can use outside the docs site.

### Heads up

- `RichTextEditorProps` no longer has `enableMentions` and `enableTags`. They never did anything. If you typed against them, remove them.
- `RichTextEditorContent` now passes sanitized HTML to `onChange`, and an empty string when nothing is left. It no longer uses the `prose` classes.
- In the `useDataTable*` hooks, empty cells sort last, and `null` or `undefined` no longer match a search for those words.

### New components

**Cosmic AI**
- **ToolCall:** status, arguments, result and timing
- **Reasoning:** opens while streaming, then collapses
- **ApprovalCard:** approve or deny an agent's action, with risk, details and a diff
- **Citation, CitationList:** only http and https links are rendered
- **PromptSuggestions, AttachmentChip**

**Forms**
- **Field:** label, hint and error without a form library
- **DatePicker, TimePicker, MultiSelect, ColorPicker:** each takes a `name` and works in a plain HTML form

**Data and content.** Earlier versions exported only the parts and hooks of these four.
- **DataTable:** search, sorting, pagination and a column menu. Selection, filters, pinning, resizing, inline editing, row details, heatmap and totals are opt-in.
- **DateRangePicker:** calendar and shortcuts, one or two months, optional times and limits
- **FileUpload:** type, size and count checks that also apply to dropped files, and uploads through your own `onUpload` with progress, retry and cancel
- **RichTextEditor:** formatting, links, Markdown-style typing shortcuts, preview and full screen

**Theming**
- **ThemeProvider** and `useCosmosTheme`: ten built-in colour themes or your own tokens, with optional dark-mode handling and storage. Text on primary and accent meets WCAG AA in both modes.

### Fixed

- The cursor no longer jumps to the start while typing in a controlled `RichTextEditorContent`.
- `formatDate(date, "iso")` and `formatShortDate("YYYY-MM-DD")` no longer shift by a day in some time zones, and `daysDifference` is right across clock changes.
- The `FileUpload` parts work with a keyboard, and show remove and retry on touch screens.
- `DataTableInlineEditor` no longer saves after Escape, or twice after Enter.
- Buttons inside these parts no longer submit a surrounding form.
- `outline-destructive` on Badge and Button meets WCAG AA in dark mode.

### Install

```bash
npm install @cosmos-ds/react@1.5.0
```

Requires React 18 or 19 and Tailwind CSS 4.

Full changelog: [`packages/cosmos-react/CHANGELOG.md`](https://github.com/specialkartik1993/Cosmosdesignsystem/blob/main/packages/cosmos-react/CHANGELOG.md)

## @cosmos-ds/mcp 0.2.1 (tag `mcp-v0.2.1`)

- The bundled registry now describes `@cosmos-ds/react` 1.5.0: 99 components, with descriptions and examples for the new ones. The tools are unchanged.

```bash
npx @cosmos-ds/mcp@0.2.1
```

## @cosmos-ds/react 1.4.0 (tag `v1.4.0`)

More variants and sizes across atoms, molecules and organisms. Every addition is an optional prop with an unchanged default, with one type-level change noted below.

### Heads up

`Input` and `PasswordInput` `size` now takes `sm | md | lg | xl` instead of the native numeric HTML `size`. If you passed a number (for example `size={20}`), move it to a width class or `style`.

### New variants and sizes

**Atoms**
- **Button:** variants `tonal`, `info`, `dark`, `gradient`, `glass`, `outline-primary`, `outline-destructive`; sizes `2xl`, `icon-xs`, `icon-sm`, `icon-lg`, `icon-xl`
- **Badge:** variants `muted`, `success-solid`, `warning-solid`, `info-solid`, `outline-success`, `outline-warning`, `outline-info`, `outline-destructive`, `gradient`; size `xl`
- **Input / PasswordInput:** `variant` (`default`, `filled`, `ghost`, `underline`), `size`, `shape` (`default`, `pill`)
- **Progress:** `variant` (`default`, `success`, `warning`, `destructive`, `info`, `gradient`) and `size` (`xs` to `xl`)
- **Switch, Checkbox:** `size` (`sm` to `xl`)
- **Avatar:** `size` (`xs` to `2xl`), `shape` (`circle`, `rounded`, `square`), `ring`

**Molecules**
- **Alert:** `success`, `warning`, `info`, `primary`, `muted`, `outline`, `accent`
- **Card:** `variant` (`default`, `outline`, `elevated`, `filled`, `ghost`, `glass`, `gradient`, `interactive`) and `radius`
- **Tabs:** `TabsList` takes `variant` (`default`, `line`, `pills`, `outline`, `solid`) and `size`

**Organisms**
- **Table:** `variant` (`default`, `striped`, `bordered`, `grid`, `ghost`), `density`, `stickyHeader`
- **PricingCard:** `variant` and `align`
- **PageHeader:** `size`, `align`, `divider`
- **FeatureGrid:** 1, 5 and 6 columns; **FeatureItem:** `variant` (`default`, `card`, `inline`, `centered`)

### Docs site and tooling (not part of the npm package)

- Nine new 2027 colour themes: Cocoa Clay, Digital Lavender, Aurora Mint, Solar Flare, Deep Ocean, Matcha Sage, Berry Neon, Ink & Gold, Rosewood. Every primary passes WCAG AA with white text.
- Seven new font pairings, bundled locally (no Google requests): Geist, Bricolage Grotesque + Onest, Instrument Serif + Sans, Fraunces + Figtree, Schibsted Grotesk + Newsreader, Red Hat Display + Albert Sans, Onest + Geist Mono.
- Ten new icon categories on the Icons page (933 unique icons in total).
- The A2UI catalog grows from 31 to 33 components: `Image` (alt text required) and `Icon`, plus `tone`, `variant` and `size` props and a `title` on `Modal`. It is still experimental and lives in the docs app.
- One shared A2UI validator now serves the docs app and `@cosmos-ds/mcp`. It catches orphaned components, cycles, table rows with the wrong cell count, out-of-range values, empty labels, modals without a title and unbound data.
- Fixed: A2UI `ChoicePicker` option ids are now unique per picker, so a label no longer toggles a different group.
- The docs site no longer depends on Figma Make. It builds as a standard Vite project.

### Install

```bash
npm install @cosmos-ds/react@1.4.0
```

Requires React 18 or 19 and Tailwind CSS 4.

Full changelog: [`packages/cosmos-react/CHANGELOG.md`](https://github.com/specialkartik1993/Cosmosdesignsystem/blob/main/packages/cosmos-react/CHANGELOG.md)

## @cosmos-ds/mcp 0.2.0 (tag `mcp-v0.2.0`)

- `validate_a2ui` now shares its structural checks with the docs app. It reports orphaned components, cycles, table rows with the wrong cell count, out-of-range Progress and Stepper values, Select values not among the options, empty labels, modals without a title and unbound data paths.
- It no longer reports false `unknown_property` warnings on valid basic-catalog components, and it now checks heading order and button names too.
- `get_a2ui_catalog` returns the 33-component catalog: new `Image` and `Icon`, plus `tone`, `variant`, `size` and `Modal` `title`.

```bash
npx @cosmos-ds/mcp@0.2.0
```
