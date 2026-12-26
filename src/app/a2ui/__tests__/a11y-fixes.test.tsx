import * as React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useA2ui, CosmosSurfaces } from "../useA2ui";
import { COSMOS_CATALOG_ID } from "../catalog";

const wrap = (components: unknown[], data: unknown = {}) => [
  { version: "1.0", createSurface: { surfaceId: "s", catalogId: COSMOS_CATALOG_ID } },
  { version: "1.0", updateComponents: { surfaceId: "s", components } },
  { version: "1.0", updateDataModel: { surfaceId: "s", path: "/", value: data } },
];

function Surface({ messages }: { messages: unknown[] }) {
  const a = useA2ui();
  React.useEffect(() => { a.reset(messages); }, []);
  return <CosmosSurfaces surfaces={a.surfaces} />;
}

describe("A2UI accessibility fixes", () => {
  it("two ChoicePickers with the same option value keep separate labels", async () => {
    render(<Surface messages={wrap([
      { id: "root", component: "Column", children: ["p1", "p2"] },
      { id: "p1", component: "ChoicePicker", label: "First", options: [{ label: "Yes", value: "yes" }], value: { "@path": "/a" } },
      { id: "p2", component: "ChoicePicker", label: "Second", options: [{ label: "Yes", value: "yes" }], value: { "@path": "/b" } },
    ], { a: [], b: [] })} />);
    const ids = screen.getAllByRole("radio").map((r) => r.id);
    expect(new Set(ids).size).toBe(2);
    // Clicking the second group's label selects the second group's radio, not the first.
    const second = within(screen.getByRole("group", { name: "Second" }));
    await userEvent.click(second.getByText("Yes"));
    expect(second.getByRole("radio")).toBeChecked();
    expect(within(screen.getByRole("group", { name: "First" })).getByRole("radio")).not.toBeChecked();
  });

  it("Slider thumb is named by the agent's label", () => {
    render(<Surface messages={wrap([{ id: "root", component: "Slider", label: "Volume", min: 0, max: 10, value: 3 }])} />);
    expect(screen.getByRole("slider", { name: "Volume" })).toBeInTheDocument();
  });

  it("Modal uses the agent's title as the dialog's accessible name", async () => {
    render(<Surface messages={wrap([
      { id: "root", component: "Modal", title: "Delete project", trigger: "b", content: "c" },
      { id: "b", component: "Button", child: "bt", action: { event: { name: "o" } } },
      { id: "bt", component: "Text", text: "Delete" },
      { id: "c", component: "Text", text: "This cannot be undone." },
    ])} />);
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByRole("dialog", { name: "Delete project" })).toBeInTheDocument();
  });
});

describe("Image, Icon and variant props", () => {
  it("Image renders with alt text and drops unsafe URLs", () => {
    const { container, rerender } = render(<Surface messages={wrap([{ id: "root", component: "Image", url: "https://example.com/a.png", description: "A chart of sales" }])} />);
    expect(screen.getByRole("img", { name: "A chart of sales" })).toHaveAttribute("src", "https://example.com/a.png");
    rerender(<Surface key="x" messages={wrap([{ id: "root", component: "Image", url: "javascript:alert(1)", description: "bad" }])} />);
    expect(container.querySelector("img")).toBeNull();
  });

  it("Icon is decorative and falls back safely", () => {
    const { container } = render(<Surface messages={wrap([{ id: "root", component: "Icon", name: "mail" }])} />);
    const svg = container.querySelector("svg")!;
    expect(svg).toHaveAttribute("aria-hidden", "true");
  });

  it("Button tone and size reach the component", () => {
    render(<Surface messages={wrap([
      { id: "root", component: "Button", child: "t", tone: "destructive", size: "lg", action: { event: { name: "x" } } },
      { id: "t", component: "Text", text: "Delete" },
    ])} />);
    expect(screen.getByRole("button", { name: "Delete" })).toHaveClass("bg-destructive", "h-10");
  });

  it("Progress, Badge and Table variants are applied", () => {
    const { container } = render(<Surface messages={wrap([
      { id: "root", component: "Column", children: ["p", "b", "t"] },
      { id: "p", component: "Progress", value: 50, label: "Done", variant: "success" },
      { id: "b", component: "Badge", text: "Pro", variant: "gradient", size: "xl" },
      { id: "t", component: "Table", caption: "c", columns: ["a"], rows: [["1"]], variant: "striped", density: "compact" },
    ])} />);
    expect(container.querySelector('[data-slot="progress-indicator"]')).toHaveClass("bg-emerald-600");
    expect(screen.getByText("Pro")).toHaveClass("from-primary");
    expect(screen.getByRole("table", { name: "c" })).toHaveClass("text-xs");
  });
});
