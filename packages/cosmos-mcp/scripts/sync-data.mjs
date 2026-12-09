// Copies the generated registry and A2UI catalog into this package so it works standalone.
import { copyFileSync, mkdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../../..");
mkdirSync(resolve(here, "../data"), { recursive: true });
for (const [from, to] of [
  ["packages/cosmos-react/registry.json", "registry.json"],
  ["packages/cosmos-react/llms-full.txt", "llms-full.txt"],
  ["src/app/a2ui/cosmos-catalog.json", "cosmos-catalog.json"],
]) copyFileSync(resolve(root, from), resolve(here, "../data", to));
console.log("Synced data.");
