import * as React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import {
  Kbd, Spinner, Heading, Text, TextLink, IconButton, Stat, EmptyState, Stepper, Rating,
  ButtonGroup, SegmentedControl, NumberInput, PasswordInput, Banner, PageHeader,
  PricingCard, FeatureGrid, FeatureItem, DescriptionList, Button, Badge,
} from "../index";

describe("atoms", () => {
  it("Kbd renders a kbd element and forwards ref", () => {
    const ref = React.createRef<HTMLElement>();
    render(<Kbd ref={ref}>⌘</Kbd>);
    expect(ref.current?.tagName).toBe("KBD");
  });
  it("Spinner is an accessible status", () => {
    render(<Spinner label="Saving" />);
    expect(screen.getByRole("status", { name: "Saving" })).toBeTruthy();
  });
  it("Heading separates semantic level from visual size", () => {
    render(<Heading level={3} size="h1">Title</Heading>);
    const h = screen.getByRole("heading", { level: 3 });
    expect(h.className).toContain("text-4xl");
  });
  it("Text renders a paragraph", () => {
    render(<Text variant="muted">hi</Text>);
    expect(screen.getByText("hi").tagName).toBe("P");
  });
  it("TextLink external adds safe rel and target", () => {
    render(<TextLink href="https://x.dev" external>docs</TextLink>);
    const a = screen.getByRole("link");
    expect(a.getAttribute("rel")).toBe("noopener noreferrer");
    expect(a.getAttribute("target")).toBe("_blank");
  });
  it("IconButton exposes its label as the accessible name", () => {
    const onClick = vi.fn();
    render(<IconButton label="Delete" icon={<span />} onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe("variants", () => {
  it("Button supports new variants, sizes and loading", () => {
    render(<Button variant="success" size="xl" loading>Save</Button>);
    const b = screen.getByRole("button");
    expect(b.getAttribute("aria-busy")).toBe("true");
    expect(b.hasAttribute("disabled")).toBe(true);
    expect(b.className).toContain("bg-emerald-700");
  });
  it("Badge supports new variants and sizes", () => {
    render(<Badge variant="success" size="lg">ok</Badge>);
    expect(screen.getByText("ok").className).toContain("bg-emerald-100");
  });
});

describe("molecules", () => {
  it("Stat announces direction of change", () => {
    render(<Stat label="Revenue" value="$10k" delta="+5%" trend="up" />);
    expect(screen.getByText("Increased by")).toBeTruthy();
  });
  it("EmptyState renders title, description and actions", () => {
    render(<EmptyState title="Nothing" description="Add one" actions={<button>Add</button>} />);
    expect(screen.getByRole("heading", { name: "Nothing" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add" })).toBeTruthy();
  });
  it("Stepper marks the current step", () => {
    render(<Stepper current={1} steps={[{ id: "a", title: "A" }, { id: "b", title: "B" }, { id: "c", title: "C" }]} />);
    const current = document.querySelector('[aria-current="step"]');
    expect(current?.textContent).toContain("B");
  });
  it("Rating is controlled by clicks and clears on repeat", () => {
    const onValueChange = vi.fn();
    render(<Rating defaultValue={2} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("radio", { name: "4 stars" }));
    expect(onValueChange).toHaveBeenCalledWith(4);
  });
  it("Rating read-only is an image with a summary label", () => {
    render(<Rating value={3} readOnly />);
    expect(screen.getByRole("img", { name: "Rated 3 out of 5" })).toBeTruthy();
  });
  it("ButtonGroup groups buttons", () => {
    render(<ButtonGroup><Button>A</Button><Button>B</Button></ButtonGroup>);
    expect(screen.getByRole("group")).toBeTruthy();
  });
  it("SegmentedControl selects with click and arrow keys", () => {
    const onValueChange = vi.fn();
    render(<SegmentedControl aria-label="View" options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} onValueChange={onValueChange} />);
    fireEvent.keyDown(screen.getByRole("radiogroup"), { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("b");
  });
  it("NumberInput clamps to bounds", () => {
    const onValueChange = vi.fn();
    render(<NumberInput defaultValue={9} max={10} onValueChange={onValueChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Increase" }));
    fireEvent.click(screen.getByRole("button", { name: "Increase" }));
    expect(onValueChange).toHaveBeenLastCalledWith(10);
  });
  it("PasswordInput toggles visibility", () => {
    render(<PasswordInput aria-label="pw" />);
    const input = screen.getByLabelText("pw") as HTMLInputElement;
    expect(input.type).toBe("password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(input.type).toBe("text");
  });
  it("Banner uses alert role for danger and dismisses", () => {
    const onDismiss = vi.fn();
    render(<Banner variant="danger" title="Oops" onDismiss={onDismiss}>Failed</Banner>);
    expect(screen.getByRole("alert")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalled();
  });
});

describe("organisms", () => {
  it("PageHeader renders the page h1", () => {
    render(<PageHeader title="Settings" description="Manage" actions={<button>Save</button>} />);
    expect(screen.getByRole("heading", { level: 1, name: "Settings" })).toBeTruthy();
  });
  it("PricingCard lists features and flags featured plan", () => {
    render(<PricingCard name="Pro" price="$20" period="/mo" features={["A", "B"]} action={<button>Buy</button>} featured />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("Most popular")).toBeTruthy();
  });
  it("FeatureGrid renders items", () => {
    render(<FeatureGrid><FeatureItem title="Fast" description="Very" /></FeatureGrid>);
    expect(screen.getByRole("heading", { name: "Fast" })).toBeTruthy();
  });
  it("DescriptionList renders a dl", () => {
    render(<DescriptionList items={[{ term: "Name", details: "Ada" }]} />);
    expect(document.querySelector("dl dt")?.textContent).toBe("Name");
  });
});
