<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/specialkartik1993/Cosmosdesignsystem/main/public/logos/cosmos-logo-dark.svg">
  <img alt="Cosmos" src="https://raw.githubusercontent.com/specialkartik1993/Cosmosdesignsystem/main/public/logos/cosmos-logo-light.svg" height="48">
</picture>

# @cosmos-ds/react

**From particles to galaxies.**

A few particles and a few forces make everything in the universe. Cosmos builds products the same way: small parts, shared laws, endless worlds.

- **Small parts:** 99 accessible React components, from buttons to data tables and AI chat, built on Radix UI and Tailwind CSS v4.
- **Shared laws:** one set of design tokens. Change a token and every component follows.
- **Endless worlds:** ten color themes or your own, in light and dark.

Every galaxy started small. Yours can start with one button.

Documentation and live examples: https://github.com/specialkartik1993/Cosmosdesignsystem

## Install

```bash
npm install @cosmos-ds/react
```

Peer dependencies: `react` and `react-dom` (18 or 19). Components forward `ref` on both versions. `tailwindcss` v4 is required because the components are styled with Tailwind utility classes.

## Set up Tailwind

In your main CSS file, import Tailwind, the Cosmos theme tokens, and tell Tailwind to scan the package so its classes are generated:

```css
@import "tailwindcss";
@import "@cosmos-ds/react/styles.css";
@source "../node_modules/@cosmos-ds/react/dist";
```

Adjust the `@source` path so it points at `node_modules/@cosmos-ds/react/dist` relative to the CSS file.

## Use

```tsx
import { Button, Card, CardHeader, CardTitle, CardContent } from "@cosmos-ds/react";

export function Example() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Hello Cosmos</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>Launch</Button>
      </CardContent>
    </Card>
  );
}
```

Each component can also be imported on its own, which keeps bundles small:

```tsx
import { Button } from "@cosmos-ds/react/button";
```

## Dark mode

Dark mode is class based. Add the `dark` class to `<html>` (or any ancestor) to switch every component to the dark palette.

## Toast notifications

`Toaster` (from `@cosmos-ds/react/sonner`) reads the theme through `next-themes`. Wrap your app in a `ThemeProvider` from `next-themes`, or pass your own `theme` prop.

## License

MIT. Some components are adapted from [shadcn/ui](https://ui.shadcn.com/) (MIT). See `LICENSE` and the repository's `ATTRIBUTIONS.md`.

## Using with AI coding tools

The package ships a machine-readable description of every component, generated from the source:

- `@cosmos-ds/react/llms.txt`: short index and rules (llms.txt convention)
- `@cosmos-ds/react/llms-full.txt`: every component with exports, variants, when to use and an example
- `@cosmos-ds/react/registry.json`: the same data as JSON

For an MCP client, run `npx -y @cosmos-ds/mcp` (see the repository's `.mcp.json.example`). It exposes component lookup, search, design rules and an experimental A2UI validator.

Point your tool at `node_modules/@cosmos-ds/react/llms-full.txt` (or paste it into your project's `AGENTS.md` / `CLAUDE.md` / Cursor rules) and it will use the right components, variants and accessibility patterns.
