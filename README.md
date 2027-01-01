<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/logos/cosmos-logo-dark.svg">
  <img alt="Cosmos" src="public/logos/cosmos-logo-light.svg" height="48">
</picture>

# Cosmos Design System

**From particles to galaxies.**

A few particles and a few forces make everything in the universe. Cosmos builds products the same way: small parts, shared laws, endless worlds.

It is an open-source React design system with 99 accessible components and one set of design tokens, for the people and the AI agents who build with them.

| In the universe | In Cosmos |
| --- | --- |
| **Forces** hold everything together | Design tokens: color, type, spacing and motion |
| **Particles** are the smallest parts | Atoms: buttons, inputs, badges |
| **Stars** form when particles gather | Molecules: cards, dialogs, tabs |
| **Galaxies** are stars moving as one | Organisms: tables, navigation, charts |

You also get light and dark themes, motion primitives, enterprise components (data grid, file upload, rich text editor, date range picker) and AI building blocks (chat, prompt, response, copilot, agent patterns). Built with React, Tailwind CSS v4 and Radix UI.

Every galaxy started small. Build your world:

- **Use it in your project:** install [`@cosmos-ds/react`](packages/cosmos-react/README.md).
- **Browse the docs site:** this repository is also the documentation and showcase app.
- **Use it with AI tools:** the package ships `llms.txt`, `llms-full.txt` and `registry.json`, and `@cosmos-ds/mcp` is an MCP server for the same data. See [AI and agents](#ai-and-agents).

## Quick start

```bash
npm install @cosmos-ds/react
```

See the [package README](packages/cosmos-react/README.md) for Tailwind setup and usage.

## AI and agents

- `registry.json`, `llms.txt`, `llms-full.txt`: generated from the component source by `pnpm registry`. CI fails if they drift (`pnpm registry:check`).
- `packages/cosmos-mcp`: stdio MCP server with `list_components`, `get_component`, `search_components`, `get_design_rules`, `get_a2ui_catalog` and `validate_a2ui`. Copy `.mcp.json.example` to `.mcp.json` to try it. Published separately as `@cosmos-ds/mcp` by pushing a tag such as `mcp-v0.1.0` (see `.github/workflows/release-mcp.yml`).
- `src/app/a2ui`: an experimental [A2UI](https://a2ui.org) catalog (33 of the 99 components), a validator, a stream parser and a playground at `/ai/a2ui`. It covers a subset of the library, not all of it.

## Develop this repository

```bash
pnpm install
pnpm dev            # documentation site
pnpm test           # unit tests
pnpm lib:build      # build the @cosmos-ds/react package
pnpm registry       # regenerate registry.json and llms files after changing components
```

The components live in `src/app/components/ui/`. Every file in that folder becomes an entry point of the published package. Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Security

Report vulnerabilities as described in [SECURITY.md](SECURITY.md). `RichTextEditor` sanitizes HTML it renders or receives by paste; if you render untrusted HTML elsewhere, sanitize it yourself.

## License

[MIT](LICENSE). Some components are adapted from shadcn/ui (MIT); see [ATTRIBUTIONS.md](ATTRIBUTIONS.md).
