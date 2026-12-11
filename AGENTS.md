# Cosmos Design System

React + Vite + Tailwind CSS docs site, and the source of the `@cosmos-ds/react` package.

## Development

- `pnpm dev` starts the Vite dev server (port `$PORT`, default 5173) with hot reload.
- `pnpm build` builds the site to `dist/`. Set `SITE_URL` (e.g. `https://docs.example.com`) so `og:image` is absolute.
- `pnpm test` runs Vitest.

## Key Files

- `src/main.tsx` - Browser entry point
- `vite.config.ts` - Vite configuration (site meta + robots.txt plugin)
- `index.html` - Page title, description, Open Graph and robots tags
- `.mise.toml` - Toolchain versions

## Project Guidelines

Read and always follow the instructions in the [project guidelines](guidelines/Guidelines.md) unless the user requests otherwise.
