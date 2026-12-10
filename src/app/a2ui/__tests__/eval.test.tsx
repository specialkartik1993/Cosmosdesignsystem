import * as React from "react";
import { describe, it, expect } from "vitest";
import { render, waitFor, cleanup } from "@testing-library/react";
import axe from "axe-core";
import { MessageProcessor } from "@a2ui/web_core";
import { A2uiSurface } from "@a2ui/react";
import { cosmosCatalog } from "../catalog";
import { validateA2uiMessages } from "../validate";
import { EVAL_CASES, messagesFor } from "../eval/prompts";

function renderMessages(messages: unknown[]) {
  function Host() {
    const [p] = React.useState(() => {
      const proc = new MessageProcessor([cosmosCatalog as any]);
      proc.processMessages(messages as any);
      return proc;
    });
    return <>{Array.from(p.model.surfacesMap.values()).map((s) => <A2uiSurface key={s.id} surface={s as any} />)}</>;
  }
  return render(<main><Host /></main>);
}

// jsdom has no layout, so colour contrast is checked in the browser audit, not here.
const axeRun = (el: Element) => axe.run(el, { rules: { "color-contrast": { enabled: false }, region: { enabled: false } } });

describe("A2UI evaluation set", () => {
  for (const c of EVAL_CASES) {
    it(`${c.id}: reference surface validates, renders and passes axe`, async () => {
      const messages = messagesFor(c);
      const v = validateA2uiMessages(messages);
      expect(v.issues.filter((i) => i.severity === "error"), JSON.stringify(v.issues)).toEqual([]);
      const { container } = renderMessages(messages);
      await waitFor(() => expect(container.querySelector("main")!.children.length).toBeGreaterThan(0));
      const res = await axeRun(container);
      expect(res.violations.map((x) => `${x.id}: ${x.nodes.map((n) => n.html).join(" | ")}`)).toEqual([]);
      cleanup();
    });
  }

  it("the set exercises every component in the catalog at least once", () => {
    const used = new Set(EVAL_CASES.flatMap((c) => c.components.map((x) => x.component as string)));
    const all = Object.keys((cosmosCatalog.toJson() as any).components);
    expect(all.filter((n) => !used.has(n))).toEqual([]);
  });
});

// Optional live run: ANTHROPIC_API_KEY=... pnpm vitest run src/app/a2ui/__tests__/eval.test.tsx
// Sends each prompt to a model with the Cosmos system prompt and applies the same checks.
const key = process.env.ANTHROPIC_API_KEY;
describe.skipIf(!key)("A2UI evaluation set (live model)", () => {
  for (const c of EVAL_CASES) {
    it(`${c.id}: model output validates and passes axe`, async () => {
      const { streamAnthropic } = await import("../llm");
      const text = await streamAnthropic([{ role: "user", content: c.prompt }], { apiKey: key!, onText: () => {} });
      const messages = text.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => JSON.parse(l));
      const v = validateA2uiMessages(messages);
      expect(v.issues.filter((i) => i.severity === "error"), JSON.stringify(v.issues)).toEqual([]);
      const { container } = renderMessages(messages);
      await waitFor(() => expect(container.querySelector("main")!.children.length).toBeGreaterThan(0));
      const res = await axeRun(container);
      expect(res.violations.map((x) => x.id)).toEqual([]);
      cleanup();
    }, 120_000);
  }
});
