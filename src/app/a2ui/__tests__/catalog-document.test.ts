import { describe, it, expect } from "vitest";
import { cosmosCatalog, COSMOS_CATALOG_ID } from "../catalog";

/**
 * The published catalog document is generated from the same Zod schemas the renderer uses,
 * so it cannot drift. Run `pnpm vitest run src/app/a2ui -u` to regenerate after a change.
 */
describe("Cosmos A2UI catalog document", () => {
  const doc = cosmosCatalog.toJson() as any;

  it("is a v1.0 catalog with the Cosmos id and LLM instructions", () => {
    expect(doc.catalogId).toBe(COSMOS_CATALOG_ID);
    expect(doc.protocolVersion).toBe("1.0");
    expect(String(doc.instructions)).toContain("Cosmos Design System");
  });

  it("includes the Cosmos-only components and the basic layout and input components", () => {
    for (const name of ["Heading", "Banner", "Stat", "Column", "Row", "Card", "Text", "Button", "TextField", "CheckBox", "Divider"])
      expect(doc.components[name], name).toBeTruthy();
  });

  it("matches the committed catalog file", async () => {
    const json = JSON.stringify(doc, null, 2) + "\n";
    await expect(json).toMatchFileSnapshot("../cosmos-catalog.json");
    await expect(json).toMatchFileSnapshot("../../../../public/a2ui/cosmos-catalog.json");
  });
});
