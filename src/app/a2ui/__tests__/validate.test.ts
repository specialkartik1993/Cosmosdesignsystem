import { describe, it, expect } from "vitest";
import { validateA2uiMessages, formatIssuesForAgent, createStreamParser } from "../validate";
import { COSMOS_CATALOG_ID } from "../catalog";

const create = { version: "1.0", createSurface: { surfaceId: "s", catalogId: COSMOS_CATALOG_ID } };
const upd = (components: any[]) => ({ version: "1.0", updateComponents: { surfaceId: "s", components } });
const codes = (m: unknown[]) => validateA2uiMessages(m).issues.map((i) => i.code);

describe("validateA2uiMessages", () => {
  it("accepts a valid surface", () => {
    const v = validateA2uiMessages([create, upd([
      { id: "root", component: "Column", children: ["h", "b", "bt"] },
      { id: "h", component: "Heading", text: "Hi", level: 1 },
      { id: "b", component: "Button", child: "bt", action: { event: { name: "go" } } },
      { id: "bt", component: "Text", text: "Go" },
    ])]);
    expect(v.issues.filter((i) => i.severity === "error")).toEqual([]);
    expect(v.ok).toBe(true);
  });

  it("flags unknown components, missing root and dangling children", () => {
    expect(codes([create, upd([{ id: "x", component: "Marquee" }])])).toEqual(expect.arrayContaining(["unknown_component", "missing_root"]));
    expect(codes([create, upd([{ id: "root", component: "Column", children: ["ghost"] }])])).toContain("dangling_child");
  });

  it("flags missing required props with a useful message", () => {
    const v = validateA2uiMessages([create, upd([{ id: "root", component: "Progress", value: 3 }])]);
    expect(v.ok).toBe(false);
    expect(v.issues.some((i) => i.code === "invalid_props" && i.message.includes("label"))).toBe(true);
  });

  it("warns on skipped heading levels and multiple h1", () => {
    const c = codes([create, upd([
      { id: "root", component: "Column", children: ["a", "b", "c"] },
      { id: "a", component: "Heading", text: "A", level: 1 },
      { id: "b", component: "Heading", text: "B", level: 3 },
      { id: "c", component: "Heading", text: "C", level: 1 },
    ])]);
    expect(c).toEqual(expect.arrayContaining(["heading_skip", "multiple_h1"]));
  });

  it("rejects malformed messages and formats a repair prompt", () => {
    const v = validateA2uiMessages([{ hello: "world" }]);
    expect(v.ok).toBe(false);
    expect(formatIssuesForAgent(v)).toContain("invalid_message");
  });
});

describe("createStreamParser", () => {
  it("assembles messages split across chunks and ignores code fences", () => {
    const p = createStreamParser();
    const a = p.push('```json\n{"version":"1.0","deleteSurface":{"surf');
    expect(a.messages).toHaveLength(0);
    const b = p.push('aceId":"s"}}\n{"version":"1.0","deleteSurface":{"surfaceId":"t"}}');
    expect(b.messages).toHaveLength(1);
    const c = p.flush();
    expect(c.messages).toHaveLength(1);
    expect(c.errors).toEqual([]);
  });
  it("reports unparsable lines", () => {
    const p = createStreamParser();
    expect(p.push("not json\n").errors).toHaveLength(1);
  });
});

import { validateA2uiMessages as validate2 } from "../validate";
import { validateA2ui as validateMcp } from "../../../../packages/cosmos-mcp/lib/core.mjs";

const wrap = (components: unknown[], data: unknown = {}) => [
  { version: "1.0", createSurface: { surfaceId: "s", catalogId: COSMOS_CATALOG_ID } },
  { version: "1.0", updateComponents: { surfaceId: "s", components } },
  { version: "1.0", updateDataModel: { surfaceId: "s", path: "/", value: data } },
];

describe("structural checks (shared with the MCP validator)", () => {
  const cases: [string, unknown[], string][] = [
    ["orphan", [{ id: "root", component: "Text", text: "hi" }, { id: "x", component: "Text", text: "lost" }], "orphan_component"],
    ["cycle", [{ id: "root", component: "Column", children: ["a"] }, { id: "a", component: "Column", children: ["root"] }], "cycle"],
    ["table rows", [{ id: "root", component: "Table", caption: "c", columns: ["a", "b"], rows: [["1"]] }], "table_row_mismatch"],
    ["progress range", [{ id: "root", component: "Progress", value: 150, label: "p" }], "out_of_range"],
    ["stepper range", [{ id: "root", component: "Stepper", steps: [{ title: "a" }, { title: "b" }], current: 5 }], "out_of_range"],
    ["select value", [{ id: "root", component: "Select", label: "L", options: [{ label: "A", value: "a" }], value: "zzz" }], "value_not_in_options"],
    ["empty label", [{ id: "root", component: "Switch", label: "  ", value: true }], "empty_label"],
    ["modal title", [{ id: "root", component: "Modal", trigger: "t", content: "c" }, { id: "t", component: "Button", child: "tt", action: { event: { name: "o" } } }, { id: "tt", component: "Text", text: "Open" }, { id: "c", component: "Text", text: "Sure?" }], "modal_title"],
    ["unbound path", [{ id: "root", component: "TextField", label: "x", value: { "@path": "/nope" } }], "unbound_path"],
  ];
  it.each(cases)("%s is reported by both validators with the same code", (_n, components, code) => {
    const m = wrap(components);
    expect(validate2(m).issues.map((i) => i.code)).toContain(code);
    expect(validateMcp(m).issues.map((i: { code: string }) => i.code)).toContain(code);
  });

  it("a clean surface has no issues in either validator", () => {
    const m = wrap([
      { id: "root", component: "Column", children: ["h", "tf", "mo"] },
      { id: "h", component: "Heading", text: "Hi", level: 1 },
      { id: "tf", component: "TextField", label: "Name", value: { "@path": "/n" } },
      { id: "mo", component: "Modal", title: "Confirm", trigger: "b", content: "c" },
      { id: "b", component: "Button", child: "bt", action: { event: { name: "o" } } },
      { id: "bt", component: "Text", text: "Open" },
      { id: "c", component: "Text", text: "Sure?" },
    ], { n: "" });
    expect(validate2(m).issues).toEqual([]);
    expect(validateMcp(m).issues).toEqual([]);
  });
});

describe("Image requires alt text and new props validate", () => {
  it("rejects an Image with no description in both validators", () => {
    const m = wrap([{ id: "root", component: "Image", url: "https://example.com/a.png" }]);
    expect(validate2(m).ok).toBe(false);
    expect(validateMcp(m).ok).toBe(false);
  });
  it("rejects unknown enum values for the new props in both validators", () => {
    const m = wrap([{ id: "root", component: "Progress", value: 1, label: "p", variant: "rainbow" }]);
    expect(validate2(m).ok).toBe(false);
    expect(validateMcp(m).ok).toBe(false);
  });
});
