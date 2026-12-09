# Cosmos Design System: guidelines for AI and contributors

The authoritative, always-current component list is `packages/cosmos-react/llms-full.txt` (also `registry.json`). Read it before creating UI. Regenerate it with `pnpm registry` after adding or changing a component.

## General

- Use flexbox and grid for layout; avoid absolute positioning unless necessary.
- Keep files small. One component per file in `src/app/components/ui/`, exported from `ui/index.ts` under its atomic-design section.
- Prefer composing existing components over writing new markup.

## Using the design system

- Style only with semantic tokens: `bg-background`, `text-foreground`, `bg-primary`, `text-muted-foreground`, `border-border`. Never hard-code hex values; dark mode works through the `.dark` class.
- Choose `variant` and `size` props over `className` overrides. Use `className` for layout only (margin, width, grid placement).
- Never apply opacity modifiers to `text-muted-foreground` (for example `/50`); it fails WCAG AA contrast.
- Base font size is 14-16px; body text uses `Text`, headings use `Heading` (semantic `level` is independent of visual `size`).
- Icon-only controls use `IconButton` (its `label` is required) or carry an `aria-label`.
- Every form control has a `Label` (`htmlFor` + `id`) or an `aria-label`.
- One `h1` per page (`PageHeader`); heading levels never skip.
- Use `Select` for 3-7 options, `Combobox` for more, `RadioGroup` or `SegmentedControl` for 2-5, never a dropdown for 2 or fewer.
- Destructive confirmations use `AlertDialog`; other modals use `Dialog` with a `DialogTitle`.
- Transient feedback uses `toast` (Sonner); persistent page messages use `Banner`; inline form messages use `Alert`.
- Empty lists use `EmptyState` with a next action; loading uses `Skeleton` (shaped content) or `Spinner` (short waits).
- Respect `prefers-reduced-motion` for motion components.

## Adding a component

1. Create `src/app/components/ui/<name>.tsx`: `React.forwardRef`, `data-slot`, `cva` for variants, `cn()` for classes, a `displayName`, and a JSDoc line describing it.
2. Export it from `ui/index.ts` in the right section, and add its `./<name>` entry to `packages/cosmos-react/package.json` `exports`.
3. Add an entry to `packages/cosmos-react/registry/meta.json` (`description`, `whenToUse`, `example`).
4. Add tests (render, accessible name/role, keyboard behaviour where relevant).
5. Run `pnpm registry`, `pnpm test`, `npx tsc --noEmit -p packages/cosmos-react`.
6. Add a line to `packages/cosmos-react/CHANGELOG.md`.

## Accessibility bar

WCAG 2.1 AA: 4.5:1 text contrast, visible focus (`focus-visible:ring`), keyboard operable, correct roles, accessible names. Run axe on any new docs page before merging.
