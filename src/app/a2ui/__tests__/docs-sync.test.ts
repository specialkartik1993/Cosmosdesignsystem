import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import catalog from "../cosmos-catalog.json";

const root = resolve(__dirname, "../../../..");
const read = (p: string) => readFileSync(resolve(root, p), "utf8");

describe("A2UI copies and documented counts stay in sync", () => {
  it.each([
    ["src/app/a2ui/cosmos-catalog.json", "public/a2ui/cosmos-catalog.json"],
    ["src/app/a2ui/cosmos-catalog.json", "packages/cosmos-mcp/data/cosmos-catalog.json"],
    ["packages/cosmos-react/registry.json", "packages/cosmos-mcp/data/registry.json"],
    ["packages/cosmos-react/llms-full.txt", "packages/cosmos-mcp/data/llms-full.txt"],
  ])("%s matches %s (run packages/cosmos-mcp/scripts/sync-data.mjs)", (a, b) => {
    expect(read(b)).toBe(read(a));
  });

  it("the root README states the real component counts", () => {
    const registry = JSON.parse(read("packages/cosmos-react/registry.json"));
    const m = read("README.md").match(/\((\d+) of the (\d+) components\)/);
    expect(m, "README should say '(N of the M components)'").not.toBeNull();
    expect(Number(m![1])).toBe(Object.keys(catalog.components).length);
    expect(Number(m![2])).toBe(registry.components.length);
  });
});
