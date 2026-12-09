# Cosmos A2UI catalog (experimental)

Lets any agent describe a UI as [A2UI](https://github.com/a2ui-project/a2ui) v1.0 JSON and have it rendered with Cosmos components.

- `catalog.tsx`: the catalog. It reuses A2UI's basic component APIs (Column, Row, Card, Text, Divider, Button, TextField, CheckBox) rendered with Cosmos components, and adds Cosmos-only components (Heading, Banner, Stat).
- `cosmos-catalog.json` (also served at `public/a2ui/cosmos-catalog.json`): the catalog document an agent reads, generated from the same Zod schemas by `catalog.toJson()`. After changing `catalog.tsx`, regenerate with `pnpm vitest run src/app/a2ui -u`.
- `__tests__/catalog.test.tsx`: end-to-end test: agent messages in, accessible UI out, action back with bound data.

```tsx
import { MessageProcessor } from "@a2ui/web_core";
import { A2uiSurface } from "@a2ui/react";
import { cosmosCatalog } from "./catalog";

const processor = new MessageProcessor([cosmosCatalog], (action) => sendToAgent(action));
processor.processMessages(messagesFromAgent);
// then render <A2uiSurface surface={s} /> for each processor.model.surfacesMap value
```
