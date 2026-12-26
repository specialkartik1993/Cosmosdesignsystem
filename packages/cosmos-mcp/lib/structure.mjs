/**
 * Structural checks for a flat A2UI component list. Shared by the MCP server and the docs app
 * so both report the same issues. Pure JavaScript with no dependencies.
 *
 * Schema-level checks (unknown component, invalid props) live in each validator because they
 * need the catalog; everything about the *shape of the tree* lives here.
 */

/** Ids a component refers to as children. */
export function childIds(c) {
  const out = [];
  for (const k of ["child", "trigger", "content"]) if (typeof c[k] === "string") out.push(c[k]);
  if (Array.isArray(c.children)) out.push(...c.children.filter((x) => typeof x === "string"));
  for (const list of [c.tabs, c.items])
    if (Array.isArray(list)) for (const t of list) if (typeof t?.child === "string") out.push(t.child);
  if (c.component === "EmptyState" && typeof c.action === "string") out.push(c.action);
  return out;
}

/** Merges every updateDataModel message into one object (best effort, enough to resolve bindings). */
export function collectData(messages) {
  const data = {};
  for (const m of messages) {
    const u = m?.updateDataModel;
    if (!u) continue;
    const path = typeof u.path === "string" ? u.path : "/";
    const parts = path.split("/").filter(Boolean);
    if (!parts.length) {
      if (u.value && typeof u.value === "object") Object.assign(data, u.value);
      continue;
    }
    let cur = data;
    parts.slice(0, -1).forEach((p) => { cur = cur[p] && typeof cur[p] === "object" ? cur[p] : (cur[p] = {}); });
    cur[parts[parts.length - 1]] = u.value;
  }
  return data;
}

const isLiteralNumber = (v) => typeof v === "number" && Number.isFinite(v);
const isLiteralString = (v) => typeof v === "string";
const bindingPath = (v) => (v && typeof v === "object" && typeof v["@path"] === "string" ? v["@path"] : null);

function resolves(data, path) {
  let cur = data;
  for (const p of path.split("/").filter(Boolean)) {
    if (cur == null || typeof cur !== "object" || !(p in cur)) return false;
    cur = cur[p];
  }
  return true;
}

/**
 * @param {Map<string, Record<string, any>>} components  id -> component
 * @param {Record<string, any>} [data]  merged data model
 * @returns {{severity: "error"|"warning", code: string, componentId?: string, message: string}[]}
 */
export function checkStructure(components, data = {}) {
  const issues = [];
  const add = (severity, code, message, componentId) => issues.push({ severity, code, message, ...(componentId ? { componentId } : {}) });
  if (!components.size || !components.has("root")) return issues;

  // Reachability, cycles and heading order in one walk from root (document order).
  const reached = new Set();
  const headings = [];
  const onPath = new Set();
  const cyclic = new Set();
  const walk = (id) => {
    const c = components.get(id);
    if (!c) return;
    if (onPath.has(id)) { cyclic.add(id); return; }
    if (reached.has(id)) return;
    reached.add(id);
    onPath.add(id);
    if (c.component === "Heading") headings.push(isLiteralNumber(c.level) ? c.level : 2);
    for (const ch of childIds(c)) walk(ch);
    onPath.delete(id);
  };
  walk("root");

  for (const id of cyclic)
    add("error", "cycle", `Component "${id}" is its own ancestor. A component tree cannot loop back on itself.`, id);
  for (const id of components.keys())
    if (!reached.has(id)) add("warning", "orphan_component", `Component "${id}" is not reachable from "root" and will never be shown. Add it to a parent or remove it.`, id);

  if (headings.filter((l) => l === 1).length > 1)
    add("warning", "multiple_h1", "More than one level-1 Heading; a page should have a single h1.");
  for (let i = 1; i < headings.length; i++)
    if (headings[i] - headings[i - 1] > 1)
      add("warning", "heading_skip", `Heading level jumps from ${headings[i - 1]} to ${headings[i]}; do not skip levels.`);

  const checkPath = (id, v, what) => {
    const p = bindingPath(v);
    if (p && !resolves(data, p)) add("warning", "unbound_path", `${what} of "${id}" is bound to "${p}", which is not in the data model. Send an updateDataModel that defines it.`, id);
  };

  for (const [id, c] of components) {
    switch (c.component) {
      case "Button": {
        const child = components.get(c.child);
        if (!child || child.component !== "Text")
          add("warning", "icon_only_button", `Button "${id}" should have a Text child so it has an accessible name.`, id);
        break;
      }
      case "Table": {
        const n = Array.isArray(c.columns) ? c.columns.length : 0;
        (Array.isArray(c.rows) ? c.rows : []).forEach((r, i) => {
          if (Array.isArray(r) && r.length !== n)
            add("error", "table_row_mismatch", `Table "${id}": row ${i + 1} has ${r.length} cells but there are ${n} columns.`, id);
        });
        break;
      }
      case "Select": {
        const values = (c.options ?? []).map((o) => o?.value);
        if (isLiteralString(c.value) && c.value !== "" && !values.includes(c.value))
          add("warning", "value_not_in_options", `Select "${id}": value "${c.value}" is not one of its options (${values.join(", ")}).`, id);
        break;
      }
      case "ChoicePicker": {
        const values = (c.options ?? []).map((o) => o?.value);
        if (Array.isArray(c.value))
          for (const v of c.value)
            if (!values.includes(v)) add("warning", "value_not_in_options", `ChoicePicker "${id}": value "${v}" is not one of its options (${values.join(", ")}).`, id);
        break;
      }
      case "Progress":
        if (isLiteralNumber(c.value) && (c.value < 0 || c.value > 100))
          add("error", "out_of_range", `Progress "${id}": value ${c.value} must be between 0 and 100.`, id);
        break;
      case "Stepper": {
        const n = Array.isArray(c.steps) ? c.steps.length : 0;
        if (isLiteralNumber(c.current) && (c.current < 0 || c.current >= n))
          add("error", "out_of_range", `Stepper "${id}": current ${c.current} must be between 0 and ${Math.max(n - 1, 0)} (zero-based).`, id);
        break;
      }
      case "Slider":
        if (isLiteralNumber(c.value) && isLiteralNumber(c.max) && (c.value < (c.min ?? 0) || c.value > c.max))
          add("warning", "out_of_range", `Slider "${id}": value ${c.value} is outside ${c.min ?? 0}..${c.max}.`, id);
        break;
      case "Modal":
        if (!isLiteralString(c.title) || !c.title.trim())
          add("warning", "modal_title", `Modal "${id}" has no title, so its dialog has a generic accessible name. Add a "title".`, id);
        break;
      default:
    }

    // A visible name is required for form controls and media.
    const nameProp = { TextField: "label", CheckBox: "label", Switch: "label", Textarea: "label", Select: "label", Slider: undefined, Avatar: "name", Table: "caption", Progress: "label" }[c.component];
    if (nameProp && isLiteralString(c[nameProp]) && !c[nameProp].trim())
      add("error", "empty_label", `${c.component} "${id}": "${nameProp}" is empty. Give it a descriptive ${nameProp === "name" ? "name" : "label"}.`, id);

    if ("value" in c && ["TextField", "CheckBox", "Switch", "Textarea", "Select", "Slider", "ChoicePicker", "Progress"].includes(c.component))
      checkPath(id, c.value, "value");
    if (c.component === "Stat") checkPath(id, c.value, "value");
  }
  return issues;
}
