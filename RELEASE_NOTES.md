# Release notes

Drafts for the GitHub release bodies. The full history is in `packages/cosmos-react/CHANGELOG.md`.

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
