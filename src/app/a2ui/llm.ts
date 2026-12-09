import { cosmosCatalog } from "./catalog";

/** System prompt that teaches any model to emit Cosmos A2UI messages as JSON Lines. */
export function buildSystemPrompt(): string {
  const doc = cosmosCatalog.toJson() as any;
  const components = Object.entries(doc.components as Record<string, any>).map(([name, schema]) => {
    const props = Object.entries(schema.properties ?? {}).filter(([k]) => k !== "component")
      .map(([k, v]: [string, any]) => `${k}${(schema.required ?? []).includes(k) ? "*" : ""}${v.enum ? `(${v.enum.join("|")})` : ""}`).join(", ");
    return `- ${name}: ${props}`;
  });
  return `You generate user interfaces as A2UI v1.0 messages. Reply with ONLY JSON Lines (one JSON object per line), no prose and no code fences.

Message order: createSurface, then updateComponents, then updateDataModel.
- createSurface: {"version":"1.0","createSurface":{"surfaceId":"<id>","catalogId":"${doc.catalogId}"}}
- updateComponents: {"version":"1.0","updateComponents":{"surfaceId":"<id>","components":[...]}} A flat list; children are referenced by id; exactly one component has id "root".
- updateDataModel: {"version":"1.0","updateDataModel":{"surfaceId":"<id>","path":"/","value":{...}}}
- Bind values with {"@path":"/pointer"}. Buttons use action: {"event":{"name":"...","context":{...}}}.

Components (* = required):
${components.join("\n")}

${doc.instructions}`;
}

export type LlmOptions = { apiKey: string; model?: string; signal?: AbortSignal; onText: (delta: string) => void };

/**
 * Calls the Anthropic Messages API directly from the browser with the user's own key and streams text.
 * The key is held in memory only. Any provider works as long as it can stream text; this is the reference one.
 */
export async function streamAnthropic(messages: { role: "user" | "assistant"; content: string }[], opts: LlmOptions) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal: opts.signal,
    headers: {
      "content-type": "application/json",
      "x-api-key": opts.apiKey,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({ model: opts.model ?? "claude-sonnet-5-5", max_tokens: 4096, stream: true, system: buildSystemPrompt(), messages }),
  });
  if (!res.ok || !res.body) throw new Error(`Model request failed (${res.status}): ${(await res.text()).slice(0, 200)}`);
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  let full = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    const events = buf.split("\n\n");
    buf = events.pop() ?? "";
    for (const ev of events) {
      const data = ev.split("\n").find((l) => l.startsWith("data: "));
      if (!data) continue;
      try {
        const j = JSON.parse(data.slice(6));
        if (j.type === "content_block_delta" && j.delta?.type === "text_delta") { full += j.delta.text; opts.onText(j.delta.text); }
      } catch { /* ignore keep-alives */ }
    }
  }
  return full;
}
