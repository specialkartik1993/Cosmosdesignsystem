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

describe("catalog additions (1.3)", () => {
  it("Table renders headers and rows with an accessible name", async () => {
    renderSpec([{ id: "root", component: "Table", caption: "Plans", columns: ["Plan", "Price"], rows: [["Free", "$0"], ["Pro", "$12"]] }]);
    await waitFor(() => screen.getByRole("table", { name: "Plans" }));
    expect(screen.getAllByRole("columnheader").map((e) => e.textContent)).toEqual(["Plan", "Price"]);
    expect(screen.getByText("$12")).toBeTruthy();
  });

  it("Switch is labelled and toggles the data model", async () => {
    renderSpec([{ id: "root", component: "Switch", label: "Email alerts", value: { "@path": "/on" } }], { on: false });
    const sw = await waitFor(() => screen.getByRole("switch", { name: "Email alerts" }));
    expect(sw.getAttribute("aria-checked")).toBe("false");
    fireEvent.click(sw);
    await waitFor(() => expect(screen.getByRole("switch", { name: "Email alerts" }).getAttribute("aria-checked")).toBe("true"));
  });

  it("Textarea is labelled", async () => {
    renderSpec([{ id: "root", component: "Textarea", label: "Notes", value: { "@path": "/n" } }], { n: "hi" });
    const t = await waitFor(() => screen.getByLabelText("Notes"));
    expect((t as HTMLTextAreaElement).value).toBe("hi");
  });

  it("Select shows its label and placeholder", async () => {
    renderSpec([{ id: "root", component: "Select", label: "Country", options: [{ label: "India", value: "in" }], value: { "@path": "/c" } }], { c: "" });
    await waitFor(() => screen.getByLabelText("Country"));
    expect(screen.getByText("Select an option")).toBeTruthy();
  });

  it("Accordion reveals child content", async () => {
    renderSpec([
      { id: "root", component: "Accordion", items: [{ title: "Details", child: "t" }] },
      { id: "t", component: "Text", text: "Secret body" },
    ]);
    const trig = await waitFor(() => screen.getByRole("button", { name: "Details" }));
    fireEvent.click(trig);
    await waitFor(() => expect(screen.getByText("Secret body")).toBeTruthy());
  });

  it("Link drops unsafe schemes", async () => {
    renderSpec([
      { id: "root", component: "Column", children: ["a", "b"] },
      { id: "a", component: "Link", text: "Good", href: "https://example.com", external: true },
      { id: "b", component: "Link", text: "Bad", href: "javascript:alert(1)" },
    ]);
    await waitFor(() => screen.getByText("Good"));
    expect(screen.getByText("Good").closest("a")?.getAttribute("href")).toBe("https://example.com");
    expect(screen.getByText("Good").closest("a")?.getAttribute("rel")).toContain("noopener");
    expect(screen.getByText("Bad").closest("a")?.getAttribute("href")).toBeNull();
  });

  it("Breadcrumb marks the last item as the current page; Avatar and Tag render", async () => {
    renderSpec([
      { id: "root", component: "Column", children: ["b", "av", "tg", "sk"] },
      { id: "b", component: "Breadcrumb", items: [{ label: "Home", href: "/" }, { label: "Settings" }] },
      { id: "av", component: "Avatar", name: "Kartik Gupta" },
      { id: "tg", component: "Tag", text: "Beta", color: "blue" },
      { id: "sk", component: "Skeleton", lines: 2 },
    ]);
    await waitFor(() => screen.getByText("Settings"));
    expect(screen.getByText("Settings").getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("img", { name: "Kartik Gupta" })).toBeTruthy();
    expect(screen.getByText("Beta")).toBeTruthy();
    expect(screen.getByRole("status", { name: "Loading" })).toBeTruthy();
  });
});
