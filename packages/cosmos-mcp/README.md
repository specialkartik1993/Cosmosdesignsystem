<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/specialkartik1993/Cosmosdesignsystem/main/public/logos/cosmos-logo-dark.svg">
  <img alt="Cosmos" src="https://raw.githubusercontent.com/specialkartik1993/Cosmosdesignsystem/main/public/logos/cosmos-logo-light.svg" height="48">
</picture>

# @cosmos-ds/mcp

**One universe for people and agents.**

Cosmos builds products the way the universe does: small parts, shared laws, endless worlds. This [MCP](https://modelcontextprotocol.io) server gives AI agents the same parts and the same laws as the people they work with, so what they build fits the rest of your product.

Agents can find the right component, read how to use it, follow the design rules and check their own UI before you see it.

| Tool | Purpose |
|---|---|
| `list_components` | All components, optionally filtered by category |
| `get_component` | Exports, import path, variants, when to use, example |
| `search_components` | Find components from a plain-language need ("confirm a destructive action") |
| `get_design_rules` | Rules generated UI must follow (tokens, accessibility, composition) |
| `get_a2ui_catalog` | The Cosmos [A2UI](https://github.com/a2ui-project/a2ui) v1.0 catalog an agent may emit |
| `validate_a2ui` | Validate generated A2UI messages and get fixable issue codes back |

## Use it

```json
{
  "mcpServers": {
    "cosmos": { "command": "npx", "args": ["-y", "@cosmos-ds/mcp"] }
  }
}
```

Works with any MCP client (Claude Desktop, Claude Code, Cursor, and others).

## Develop

```bash
npm install
npm run sync-data   # copies registry.json and the A2UI catalog from the repo
npm test
```

`data/` is generated from the repository (`pnpm registry` and `pnpm vitest run src/app/a2ui -u`); CI fails if it is stale.
