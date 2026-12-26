import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { checkStructure, collectData, childIds } from "./structure.mjs";

const dataDir = resolve(dirname(fileURLToPath(import.meta.url)), "../data");
const load = (f) => JSON.parse(readFileSync(resolve(dataDir, f), "utf8"));

export const registry = load("registry.json");
export const catalog = load("cosmos-catalog.json");

export function listComponents(category) {
  return registry.components
    .filter((c) => !category || c.category.toLowerCase() === String(category).toLowerCase())
    .map((c) => ({ id: c.id, category: c.category, exports: c.exports, description: c.description }));
}

export function getComponent(id) {
  const q = String(id).toLowerCase();
  return registry.components.find((c) => c.id.toLowerCase() === q || c.exports.some((e) => e.toLowerCase() === q)) ?? null;
}

export function searchComponents(query) {
  const STOP = new Set(["a","an","the","to","of","for","and","or","in","on","with","show","display","make","need","want","how","i","my","some","that","this","is","are","be","user","users","ui"]);
  // light synonym expansion so natural phrasing finds the right component
  const SYN = { metric: "stat kpi", kpi: "stat", wizard: "stepper steps", confirm: "alert-dialog dialog", popup: "dialog popover", toast: "sonner", notification: "banner sonner", dropdown: "select combobox", search: "combobox command search-bar", loading: "spinner skeleton progress", empty: "empty-state", price: "pricing-card", pricing: "pricing-card", rating: "rating", copy: "copy-button" };
  const base = String(query).toLowerCase().split(/[^a-z0-9-]+/).filter((t) => t && !STOP.has(t));
  const terms = base.flatMap((t) => [t, ...(SYN[t] ? SYN[t].split(" ") : [])]);
  return registry.components
    .map((c) => {
      const hay = `${c.id} ${c.exports.join(" ")} ${c.description} ${c.whenToUse}`.toLowerCase();
      const score = terms.reduce((n, t) => n + (hay.includes(t) ? 1 : 0) + (c.id === t ? 5 : c.id.includes(t) ? 2 : 0), 0);
      return { c, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(({ c }) => ({ id: c.id, category: c.category, description: c.description, whenToUse: c.whenToUse }));
}

const MESSAGE_KEYS = ["createSurface", "updateComponents", "updateDataModel", "deleteSurface", "callRendererFunction", "agentFunctionResponse"];

/** Validates A2UI messages against the published Cosmos catalog JSON (no React needed). */
export function validateA2ui(messages) {
  const issues = [];
  const push = (severity, code, message, componentId) => issues.push({ severity, code, message, ...(componentId ? { componentId } : {}) });
  if (!Array.isArray(messages)) return { ok: false, issues: [{ severity: "error", code: "invalid_message", message: "Expected an array of messages." }] };
  const comps = new Map();
  messages.forEach((m, i) => {
    const keys = m && typeof m === "object" ? MESSAGE_KEYS.filter((k) => k in m) : [];
    if (m?.version !== "1.0" || keys.length !== 1) return push("error", "invalid_message", `Message ${i}: needs "version":"1.0" and exactly one of ${MESSAGE_KEYS.join(", ")}.`);
    const list = m.updateComponents?.components ?? m.createSurface?.components;
    for (const c of list ?? []) {
      if (comps.has(c.id)) push("error", "duplicate_id", `Component id "${c.id}" is defined more than once.`, c.id);
      comps.set(c.id, c);
    }
  });
  if (comps.size && !comps.has("root")) push("error", "missing_root", 'No component has id "root".');
  for (const [id, c] of comps) {
    const def = catalog.components[c.component];
    if (!def) { push("error", "unknown_component", `"${c.component}" is not in the Cosmos catalog. Available: ${Object.keys(catalog.components).join(", ")}.`, id); continue; }
    // Properties and required keys live on the component itself or in any allOf branch
    // (basic-catalog components add shared props such as `checks` through allOf).
    const branches = [def, ...(def.allOf ?? [])];
    const props = Object.assign({}, ...branches.map((b) => b.properties ?? {}));
    const required = branches.flatMap((b) => b.required ?? []);
    const inherited = branches.some((b) => b.$ref && /Checkable/.test(b.$ref)) ? ["checks"] : [];
    for (const req of required)
      if (req !== "component" && !(req in c)) push("error", "invalid_props", `${c.component} "${id}": missing required property "${req}".`, id);
    for (const [k, v] of Object.entries(c)) {
      if (["id", "component", "weight", "accessibility", ...inherited].includes(k)) continue;
      const p = props[k];
      if (!p) { push("warning", "unknown_property", `${c.component} "${id}": "${k}" is not a known property.`, id); continue; }
      if (p.enum && typeof v === "string" && !p.enum.includes(v)) push("error", "invalid_props", `${c.component} "${id}": ${k} must be one of ${p.enum.join(" | ")}.`, id);
    }
    for (const r of childIds(c)) if (!comps.has(r)) push("error", "dangling_child", `"${id}" references "${r}", which is not defined.`, id);
  }
  issues.push(...checkStructure(comps, collectData(messages)));
  return { ok: !issues.some((i) => i.severity === "error"), issues };
}
