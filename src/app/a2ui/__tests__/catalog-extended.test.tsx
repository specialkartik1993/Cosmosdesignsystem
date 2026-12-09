import * as React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MessageProcessor } from "@a2ui/web_core";
import { A2uiSurface } from "@a2ui/react";
import { cosmosCatalog, COSMOS_CATALOG_ID } from "../catalog";

function renderSpec(components: any[], data: any = {}) {
  const messages = [
    { version: "1.0", createSurface: { surfaceId: "s", catalogId: COSMOS_CATALOG_ID } },
    { version: "1.0", updateComponents: { surfaceId: "s", components } },
    { version: "1.0", updateDataModel: { surfaceId: "s", path: "/", value: data } },
  ];
  function Host() {
    const [p] = React.useState(() => {
      const proc = new MessageProcessor([cosmosCatalog as any]);
      proc.processMessages(messages as any);
      return proc;
    });
    return <>{Array.from(p.model.surfacesMap.values()).map((s) => <A2uiSurface key={s.id} surface={s as any} />)}</>;
  }
  return render(<Host />);
}

describe("extended Cosmos catalog", () => {
  it("Tabs switch panels", async () => {
    renderSpec([
      { id: "root", component: "Tabs", tabs: [{ title: "One", child: "a" }, { title: "Two", child: "b" }] },
      { id: "a", component: "Text", text: "Panel A" },
      { id: "b", component: "Text", text: "Panel B" },
    ]);
    await waitFor(() => screen.getByRole("tab", { name: "One" }));
    expect(screen.getByText("Panel A")).toBeTruthy();
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Two" }));
    fireEvent.click(screen.getByRole("tab", { name: "Two" }));
    await waitFor(() => expect(screen.getByText("Panel B")).toBeTruthy());
  });

  it("Modal opens its content from the trigger", async () => {
    renderSpec([
      { id: "root", component: "Modal", trigger: "t", content: "c" },
      { id: "t", component: "Button", child: "tt", action: { event: { name: "noop" } } },
      { id: "tt", component: "Text", text: "Open" },
      { id: "c", component: "Text", text: "Inside the modal" },
    ]);
    await waitFor(() => screen.getByRole("button", { name: "Open" }));
    fireEvent.click(screen.getByRole("button", { name: "Open" }));
    await waitFor(() => expect(screen.getByText("Inside the modal")).toBeTruthy());
    expect(screen.getByRole("dialog")).toBeTruthy();
  });

  it("ChoicePicker (single) reflects bound value", async () => {
    renderSpec(
      [{ id: "root", component: "ChoicePicker", label: "Plan", options: [{ label: "Free", value: "free" }, { label: "Pro", value: "pro" }], value: { "@path": "/plan" } }],
      { plan: ["pro"] },
    );
    await waitFor(() => screen.getByRole("radio", { name: "Pro" }));
    expect(screen.getByRole("radio", { name: "Pro" }).getAttribute("aria-checked")).toBe("true");
  });

  it("Cosmos-only Progress, Badge, Stepper, EmptyState render accessibly", async () => {
    renderSpec([
      { id: "root", component: "Column", children: ["p", "b", "s", "e"] },
      { id: "p", component: "Progress", value: 40, label: "Upload progress" },
      { id: "b", component: "Badge", text: "New", variant: "success" },
      { id: "s", component: "Stepper", steps: [{ title: "A" }, { title: "B" }], current: 1 },
      { id: "e", component: "EmptyState", title: "Nothing here", text: "Add one", action: "btn" },
      { id: "btn", component: "Button", child: "bt", action: { event: { name: "add" } } },
      { id: "bt", component: "Text", text: "Add item" },
    ]);
    await waitFor(() => screen.getByRole("progressbar", { name: "Upload progress" }));
    expect(screen.getByText("New")).toBeTruthy();
    expect(document.querySelector('[aria-current="step"]')?.textContent).toContain("B");
    expect(screen.getByRole("button", { name: "Add item" })).toBeTruthy();
  });
});
