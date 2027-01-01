import * as React from "react";
import { beforeAll, describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ColorPicker, DatePicker, Field, Input, MultiSelect, TimePicker } from "../index";

beforeAll(() => { Element.prototype.scrollIntoView = () => {}; }); // cmdk calls it, jsdom lacks it

describe("Field", () => {
  it("ties label, hint and error to the control", () => {
    const { rerender } = render(<Field label="Email" hint="Work address" required><Input /></Field>);
    const input = screen.getByRole("textbox", { name: /Email/ });
    expect(input).toHaveAccessibleDescription("Work address");
    expect(input).toHaveAttribute("aria-required", "true");
    expect(input).not.toHaveAttribute("aria-invalid");
    rerender(<Field label="Email" hint="Work address" error="Required" required><Input /></Field>);
    expect(input).toHaveAccessibleDescription("Work address Required");
    expect(input).toBeInvalid();
  });
  it("keeps the control's own id and passes wiring to a function child", () => {
    render(<><Field label="A"><Input id="mine" /></Field><Field label="B">{(c) => <div><Input {...c} /></div>}</Field></>);
    expect(screen.getByLabelText("A")).toHaveAttribute("id", "mine");
    expect(screen.getByLabelText("B")).toBeInTheDocument();
  });
});

describe("DatePicker", () => {
  it("picks, submits the local day, and clears", async () => {
    const onValueChange = vi.fn();
    const { container } = render(
      <Field label="Due"><DatePicker name="due" locale="en-US" defaultValue={new Date(2027, 0, 5)} onValueChange={onValueChange} /></Field>,
    );
    const hidden = container.querySelector<HTMLInputElement>('input[name="due"]')!;
    const trigger = screen.getByRole("button", { name: "Due" });
    expect(trigger).toHaveAccessibleDescription("Jan 5, 2027");
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("gridcell", { name: "20" }));
    expect(hidden.value).toBe("2027-01-20");
    expect(screen.queryByRole("dialog")).toBeNull();
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onValueChange).toHaveBeenLastCalledWith(null);
    expect(hidden.value).toBe("");
  });
  it("blocks days outside min and max, and keeps a controlled null empty", async () => {
    const onValueChange = vi.fn();
    render(<DatePicker value={null} onValueChange={onValueChange} min={new Date(2030, 4, 10)} max={new Date(2030, 4, 20)} />);
    await userEvent.click(screen.getByRole("button", { name: "Pick a date" }));
    expect(screen.getByText("May 2030")).toBeInTheDocument();
    expect(screen.getByRole("gridcell", { name: "9" })).toBeDisabled();
    await userEvent.click(screen.getByRole("gridcell", { name: "15" }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Pick a date" })).toBeInTheDocument();
  });
});

describe("TimePicker", () => {
  it("types hour then minute, moving on by itself", async () => {
    const onValueChange = vi.fn();
    render(<TimePicker onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("spinbutton", { name: "Hour" }));
    await userEvent.keyboard("0945");
    expect(onValueChange).toHaveBeenLastCalledWith("09:45");
  });
  it("reports 24-hour values from a 12-hour display, including noon and midnight", async () => {
    const onValueChange = vi.fn();
    render(<TimePicker hourCycle={12} defaultValue="12:00" onValueChange={onValueChange} />);
    expect(screen.getByRole("spinbutton", { name: "Hour" })).toHaveValue("12");
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "AM or PM" }), "am");
    expect(onValueChange).toHaveBeenLastCalledWith("00:00");
    await userEvent.click(screen.getByRole("spinbutton", { name: "Hour" }));
    await userEvent.keyboard("03");
    expect(onValueChange).toHaveBeenLastCalledWith("03:00");
  });
  it("steps and wraps with the arrow keys", async () => {
    const onValueChange = vi.fn();
    render(<TimePicker defaultValue="10:50" minuteStep={15} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("spinbutton", { name: "Minute" }));
    await userEvent.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("10:45");
    await userEvent.keyboard("{ArrowUp}");
    expect(onValueChange).toHaveBeenLastCalledWith("10:00");
    await userEvent.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("10:45");
  });
  it("keeps the other half when a controlled time is partly cleared", async () => {
    function Controlled() {
      const [v, setV] = React.useState<string | null>("10:30");
      return <><TimePicker value={v} onValueChange={setV} /><output>{String(v)}</output></>;
    }
    render(<Controlled />);
    await userEvent.clear(screen.getByRole("spinbutton", { name: "Minute" }));
    expect(screen.getByText("null")).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: "Hour" })).toHaveValue("10");
  });
});

describe("MultiSelect", () => {
  const options = [{ value: "ai", label: "AI" }, { value: "forms", label: "Forms" }, { value: "data", label: "Data" }];
  it("adds, respects the limit, and removes with a chip button", async () => {
    const onValueChange = vi.fn();
    const { container } = render(<MultiSelect aria-label="Topics" name="t" options={options} max={2} defaultValue={["ai"]} onValueChange={onValueChange} />);
    const trigger = screen.getByRole("combobox", { name: "Topics" });
    expect(trigger).toHaveAccessibleDescription("1 selected");
    await userEvent.click(trigger);
    await userEvent.click(screen.getByRole("option", { name: "Forms" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["ai", "forms"]);
    expect(screen.getByRole("option", { name: "Data" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("option", { name: "AI" })).toBeChecked();
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "Remove AI" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["forms"]);
    expect(trigger).toHaveFocus();
    expect([...container.querySelectorAll<HTMLInputElement>('input[name="t"]')].map((i) => i.value)).toEqual(["forms"]);
  });
  it("searches by label, creates new tags once, and removes the last with Backspace", async () => {
    const onValueChange = vi.fn();
    render(<MultiSelect aria-label="Tags" creatable options={options} onValueChange={onValueChange} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Tags" }));
    const search = screen.getByPlaceholderText("Search…");
    await userEvent.type(search, "form");
    expect(screen.getByRole("option", { name: "Forms" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Data" })).toBeNull();
    await userEvent.clear(search);
    await userEvent.type(search, "FORMS");
    expect(screen.queryByRole("option", { name: /^Add/ })).toBeNull();
    await userEvent.clear(search);
    await userEvent.type(search, "zebra{Enter}");
    expect(onValueChange).toHaveBeenLastCalledWith(["zebra"]);
    await userEvent.type(search, "{Backspace}");
    expect(onValueChange).toHaveBeenLastCalledWith([]);
  });
});

describe("ColorPicker", () => {
  it("accepts short hex, rejects nonsense, and names its value", async () => {
    const onValueChange = vi.fn();
    render(<ColorPicker aria-label="Brand" defaultValue="#FFF" showContrast onValueChange={onValueChange} />);
    const trigger = screen.getByRole("button", { name: "Brand" });
    expect(trigger).toHaveAccessibleDescription("#ffffff");
    await userEvent.click(trigger);
    const pop = within(screen.getByRole("dialog"));
    expect(pop.getByText(/Black text on this colour: 21\.0:1/)).toBeInTheDocument();
    const hex = pop.getByLabelText("Hex value");
    fireEvent.change(hex, { target: { value: "nope" } });
    expect(hex).toBeInvalid();
    fireEvent.blur(hex);
    expect(hex).toHaveValue("#ffffff");
    expect(onValueChange).not.toHaveBeenCalled();
    fireEvent.change(hex, { target: { value: "abc" } });
    fireEvent.blur(hex);
    expect(onValueChange).toHaveBeenLastCalledWith("#aabbcc");
    await userEvent.click(pop.getByRole("button", { name: "Red" }));
    expect(onValueChange).toHaveBeenLastCalledWith("#dc2626");
    expect(pop.getByRole("button", { name: "Red" })).toHaveAttribute("aria-pressed", "true");
  });
});
