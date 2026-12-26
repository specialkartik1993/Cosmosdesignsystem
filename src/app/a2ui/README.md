# Cosmos A2UI catalog (experimental)

Lets any agent describe a UI as [A2UI](https://github.com/a2ui-project/a2ui) v1.0 JSON and have it rendered with Cosmos components.

- `catalog.tsx`: the catalog. It reuses A2UI's basic component APIs (Column, Row, Card, Text, Divider, Button, TextField, CheckBox, List, Tabs, Modal, ChoicePicker, Slider, Image, Icon) rendered with Cosmos components, extends some with Cosmos props (`tone`, `variant`, `size`), and adds Cosmos-only components. The full, current list is `cosmos-catalog.json`; docs and counts are derived from it, never typed by hand.
- `cosmos-catalog.json` (also served at `public/a2ui/cosmos-catalog.json` and bundled in `@cosmos-ds/mcp`): the catalog document an agent reads, generated from the same Zod schemas by `catalog.toJson()`. After changing `catalog.tsx`, run `pnpm vitest run src/app/a2ui -u`, then `node packages/cosmos-mcp/scripts/sync-data.mjs`. CI fails if any copy is stale.
- `validate.ts`: validator for a repair loop. Schema checks live here; tree-shape checks (orphans, cycles, table rows, ranges, labels, headings) are shared with the MCP server through `packages/cosmos-mcp/lib/structure.mjs`.
- `eval/prompts.ts`: reference surfaces. Every component in the catalog must appear in at least one.
- `__tests__/catalog.test.tsx`: end-to-end test: agent messages in, accessible UI out, action back with bound data.

```tsx
import { MessageProcessor } from "@a2ui/web_core";
import { A2uiSurface } from "@a2ui/react";
import { cosmosCatalog } from "./catalog";

const processor = new MessageProcessor([cosmosCatalog], (action) => sendToAgent(action));
processor.processMessages(messagesFromAgent);
// then render <A2uiSurface surface={s} /> for each processor.model.surfacesMap value
```
