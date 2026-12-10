import { cosmosCatalog } from "./catalog";

/**
 * Validation for agent output, designed for a "repair loop": every issue has a stable
 * `code`, a location and a plain-language `message`, so it can be fed straight back to the
 * model ("fix these errors and resend the surface").
 */
export type A2uiIssue = {
  severity: "error" | "warning";
  code:
    | "invalid_message" | "unknown_component" | "invalid_props" | "missing_root" | "duplicate_id"
    | "dangling_child" | "heading_skip" | "icon_only_button" | "multiple_h1";
  componentId?: string;
  message: string;
};

export type A2uiValidation = { ok: boolean; issues: A2uiIssue[] };

const MESSAGE_KEYS = ["createSurface", "updateComponents", "updateDataModel", "deleteSurface", "callRendererFunction", "agentFunctionResponse"];

/** Properties that hold component ids (children) for the Cosmos catalog. */
const CHILD_PROPS = ["child", "children", "trigger", "content", "action_child"];

function childIds(c: Record<string, any>): string[] {
  const out: string[] = [];
  for (const k of ["child", "trigger", "content"]) if (typeof c[k] === "string") out.push(c[k]);
  if (Array.isArray(c.children)) out.push(...c.children.filter((x: unknown) => typeof x === "string"));
  if (Array.isArray(c.tabs)) for (const t of c.tabs) if (typeof t?.child === "string") out.push(t.child);
  if (Array.isArray(c.items)) for (const t of c.items) if (typeof t?.child === "string") out.push(t.child);
  if (c.component === "EmptyState" && typeof c.action === "string") out.push(c.action);
  return out;
}

/** Validates a list of A2UI messages (already parsed from JSON). */
export function validateA2uiMessages(messages: unknown[]): A2uiValidation {
  const issues: A2uiIssue[] = [];
  const components = new Map<string, Record<string, any>>();

  messages.forEach((m, i) => {
    const obj = m as Record<string, any>;
    const keys = obj && typeof obj === "object" ? MESSAGE_KEYS.filter((k) => k in obj) : [];
    if (obj?.version !== "1.0" || keys.length !== 1) {
      issues.push({ severity: "error", code: "invalid_message", message: `Message ${i}: must have "version": "1.0" and exactly one of ${MESSAGE_KEYS.join(", ")}.` });
      return;
    }
    const list: unknown = obj.updateComponents?.components ?? obj.createSurface?.components;
    if (Array.isArray(list)) {
      for (const c of list as Record<string, any>[]) {
        if (components.has(c.id)) issues.push({ severity: "error", code: "duplicate_id", componentId: c.id, message: `Component id "${c.id}" is defined more than once.` });
        components.set(c.id, c);
      }
    }
  });

  if (components.size) {
    if (!components.has("root")) issues.push({ severity: "error", code: "missing_root", message: 'No component has id "root". Exactly one root is required.' });

    for (const [id, c] of components) {
      const api = cosmosCatalog.components.get(c.component);
      if (!api) {
        issues.push({ severity: "error", code: "unknown_component", componentId: id, message: `"${c.component}" is not in the Cosmos catalog. Available: ${[...cosmosCatalog.components.keys()].join(", ")}.` });
        continue;
      }
      const { id: _id, component: _c, ...props } = c;
      const parsed = (api as any).schema.safeParse(props);
      if (!parsed.success) {
        for (const e of parsed.error.issues.slice(0, 5))
          issues.push({ severity: "error", code: "invalid_props", componentId: id, message: `${c.component} "${id}": ${e.path.join(".") || "props"}: ${e.message}` });
      }
      for (const ref of childIds(c))
        if (!components.has(ref)) issues.push({ severity: "error", code: "dangling_child", componentId: id, message: `"${id}" references child "${ref}", which is not defined.` });

      if (c.component === "Button") {
        const child = components.get(c.child);
        if (child && child.component !== "Text") issues.push({ severity: "warning", code: "icon_only_button", componentId: id, message: `Button "${id}" should have a Text child so it has an accessible name.` });
      }
    }

    // Heading order: walk from root in document order.
    const seen: number[] = [];
    const walk = (id: string, visited = new Set<string>()) => {
      const c = components.get(id);
      if (!c || visited.has(id)) return;
      visited.add(id);
      if (c.component === "Heading") seen.push(typeof c.level === "number" ? c.level : 2);
      for (const ch of childIds(c)) walk(ch, visited);
    };
    walk("root");
    if (seen.filter((l) => l === 1).length > 1) issues.push({ severity: "warning", code: "multiple_h1", message: "More than one level-1 Heading; a page should have a single h1." });
    for (let i = 1; i < seen.length; i++)
      if (seen[i] - seen[i - 1] > 1) issues.push({ severity: "warning", code: "heading_skip", message: `Heading level jumps from ${seen[i - 1]} to ${seen[i]}; do not skip levels.` });
  }

  return { ok: !issues.some((i) => i.severity === "error"), issues };
}

/** Formats issues as a prompt fragment for a repair turn. */
export function formatIssuesForAgent(v: A2uiValidation): string {
  if (!v.issues.length) return "No issues.";
  return ["Your previous UI had problems. Fix them and send the corrected messages:", ...v.issues.map((i) => `- [${i.severity}] ${i.code}: ${i.message}`)].join("\n");
}

/**
 * Incremental JSONL parser for streamed agent output. Feed text chunks as they arrive;
 * complete lines are returned as messages, a trailing partial line is kept until finished.
 * Also tolerates ```json fences and a JSON array of messages.
 */
export function createStreamParser() {
  let buffer = "";
  return {
    push(chunk: string): { messages: unknown[]; errors: string[] } {
      buffer += chunk;
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      return parseLines(lines);
    },
    flush(): { messages: unknown[]; errors: string[] } {
      const rest = buffer;
      buffer = "";
      return parseLines([rest]);
    },
  };
}

function parseLines(lines: string[]) {
  const messages: unknown[] = [];
  const errors: string[] = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("```")) continue;
    try {
      const v = JSON.parse(line.replace(/,$/, ""));
      if (Array.isArray(v)) messages.push(...v);
      else messages.push(v);
    } catch {
      if (line === "[" || line === "]") continue;
      errors.push(`Could not parse line as JSON: ${line.slice(0, 80)}`);
    }
  }
  return { messages, errors };
}
