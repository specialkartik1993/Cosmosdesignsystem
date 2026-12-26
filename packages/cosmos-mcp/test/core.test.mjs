import { test } from "node:test";
import assert from "node:assert/strict";
import { listComponents, getComponent, searchComponents, validateA2ui } from "../lib/core.mjs";

const create = { version: "1.0", createSurface: { surfaceId: "s", catalogId: "x" } };
const upd = (components) => ({ version: "1.0", updateComponents: { surfaceId: "s", components } });

test("lists and filters components", () => {
  assert.ok(listComponents().length > 80);
  assert.ok(listComponents("Atoms").every((c) => c.category === "Atoms"));
});
test("gets a component by id or export name", () => {
  assert.equal(getComponent("button").id, "button");
  assert.equal(getComponent("IconButton").id, "icon-button");
  assert.equal(getComponent("nope"), null);
});
test("search ranks relevant components first", () => {
  assert.ok(searchComponents("steps wizard progress").some((c) => c.id === "stepper"));
});
test("validates a good surface", () => {
  const v = validateA2ui([create, upd([{ id: "root", component: "Banner", text: "Hi", variant: "info" }])]);
  assert.equal(v.ok, true, JSON.stringify(v.issues));
});
test("flags unknown component, missing props, bad enum, dangling child", () => {
  const v = validateA2ui([create, upd([
    { id: "root", component: "Column", children: ["ghost"] },
    { id: "a", component: "Marquee" },
    { id: "b", component: "Banner", variant: "loud" },
    { id: "c", component: "Progress", value: 1 },
  ])]);
  const codes = v.issues.map((i) => i.code);
  for (const c of ["dangling_child", "unknown_component", "invalid_props"]) assert.ok(codes.includes(c), c);
  assert.equal(v.ok, false);
});
test("natural-language search finds the right component", () => {
  assert.equal(searchComponents("show a key metric with trend")[0].id, "stat");
  assert.ok(searchComponents("confirm a destructive action").slice(0, 3).some((c) => c.id === "alert-dialog"));
});

test("no false unknown_property warnings on basic-catalog components", () => {
  const v = validateA2ui([create, upd([
    { id: "root", component: "Column", children: ["f", "pick", "sl", "go"] },
    { id: "f", component: "TextField", label: "Name", value: { "@path": "/n" } },
    { id: "pick", component: "ChoicePicker", label: "Plan", options: [{ label: "A", value: "a" }], value: ["a"] },
    { id: "sl", component: "Slider", label: "Vol", min: 0, max: 10, value: 3 },
    { id: "go", component: "Button", child: "gt", variant: "primary", action: { event: { name: "x" } } },
    { id: "gt", component: "Text", text: "Go" },
  ]), { version: "1.0", updateDataModel: { surfaceId: "s", path: "/", value: { n: "" } } }]);
  assert.deepEqual(v.issues, []);
});
test("structural checks: orphan, cycle, table rows, ranges, modal title, empty label, unbound path", () => {
  const v = validateA2ui([create, upd([
    { id: "root", component: "Column", children: ["a", "t", "p", "st", "m", "sw", "tf"] },
    { id: "a", component: "Column", children: ["root"] },
    { id: "lost", component: "Text", text: "never shown" },
    { id: "t", component: "Table", caption: "c", columns: ["x", "y"], rows: [["1"], ["1", "2"]] },
    { id: "p", component: "Progress", value: 150, label: "p" },
    { id: "st", component: "Stepper", steps: [{ title: "a" }, { title: "b" }], current: 9 },
    { id: "m", component: "Modal", trigger: "mb", content: "mc" },
    { id: "mb", component: "Button", child: "mbt", action: { event: { name: "o" } } },
    { id: "mbt", component: "Text", text: "Open" },
    { id: "mc", component: "Text", text: "Sure?" },
    { id: "sw", component: "Switch", label: "", value: true },
    { id: "tf", component: "TextField", label: "N", value: { "@path": "/missing" } },
  ])]);
  const codes = new Set(v.issues.map((i) => i.code));
  for (const c of ["orphan_component", "cycle", "table_row_mismatch", "out_of_range", "modal_title", "empty_label", "unbound_path"]) assert.ok(codes.has(c), c);
  assert.equal(v.ok, false);
});
