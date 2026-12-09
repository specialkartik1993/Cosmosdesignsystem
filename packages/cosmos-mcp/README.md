# @cosmos-ds/mcp

An [MCP](https://modelcontextprotocol.io) server that gives AI agents structured access to the Cosmos Design System.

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
