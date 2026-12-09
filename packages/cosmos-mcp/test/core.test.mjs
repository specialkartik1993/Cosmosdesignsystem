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
