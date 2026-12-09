import * as React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MessageProcessor } from "@a2ui/web_core";
import { A2uiSurface } from "@a2ui/react";
import { cosmosCatalog, COSMOS_CATALOG_ID } from "../catalog";

const messages = [
  { version: "1.0", createSurface: { surfaceId: "s1", catalogId: COSMOS_CATALOG_ID } },
  {
    version: "1.0",
    updateComponents: {
      surfaceId: "s1",
      components: [
        { id: "root", component: "Column", children: ["h", "b", "stat", "name", "go"] },
        { id: "h", component: "Heading", text: "Welcome", level: 1 },
        { id: "b", component: "Banner", variant: "warning", title: "Heads up", text: "Maintenance tonight" },
        { id: "stat", component: "Stat", label: "Revenue", value: { "@path": "/rev" }, delta: "+5%", trend: "up" },
        { id: "name", component: "TextField", label: "Your name", value: { "@path": "/user/name" } },
        { id: "go", component: "Button", child: "go_t", variant: "primary", action: { event: { name: "submit", context: { name: { "@path": "/user/name" } } } } },
        { id: "go_t", component: "Text", text: "Submit" },
      ],
    },
  },
  { version: "1.0", updateDataModel: { surfaceId: "s1", path: "/", value: { rev: "$48k", user: { name: "Ada" } } } },
] as any[];

function Host({ onAction }: { onAction: (m: unknown) => void }) {
  const [processor] = React.useState(() => {
    const p = new MessageProcessor([cosmosCatalog as any], onAction as any);
    p.processMessages(messages as any);
    return p;
  });
  const surfaces = Array.from(processor.model.surfacesMap.values());
  return <>{surfaces.map((s) => <A2uiSurface key={s.id} surface={s as any} />)}</>;
}

describe("Cosmos A2UI catalog", () => {
  it("renders an agent-described surface with Cosmos components and data binding", async () => {
    render(<Host onAction={() => {}} />);
    await waitFor(() => expect(screen.getByRole("heading", { level: 1, name: "Welcome" })).toBeTruthy());
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("$48k")).toBeTruthy();
    expect((screen.getByLabelText("Your name") as HTMLInputElement).value).toBe("Ada");
  });

  it("sends a named action with resolved context back to the agent", async () => {
    const onAction = vi.fn();
    render(<Host onAction={onAction} />);
    await waitFor(() => screen.getByRole("button", { name: "Submit" }));
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Grace" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    await waitFor(() => expect(onAction).toHaveBeenCalled());
    expect(JSON.stringify(onAction.mock.calls[0][0])).toContain("Grace");
  });
});
