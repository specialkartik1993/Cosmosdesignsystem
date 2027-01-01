import * as React from "react";
import { beforeAll, beforeEach, describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  DataTable, DateRangePicker, Field, FileUpload, RichTextEditor, applyFilter, daysDifference, formatDate, formatShortDate, matchesAccept,
  type DataTableColumnDef, type DateRange,
} from "../index";

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
  Element.prototype.hasPointerCapture ??= () => false;
  URL.createObjectURL ??= () => "blob:x";
  URL.revokeObjectURL ??= () => {};
});

type Row = { id: string; name: string; qty: number | null };
const rows: Row[] = [
  { id: "a", name: "Pear", qty: 10 }, { id: "b", name: "Apple", qty: 2 }, { id: "c", name: "Fig", qty: null }, { id: "d", name: "Lime", qty: 7 },
];
const columns: DataTableColumnDef<Row>[] = [{ key: "name", label: "Name" }, { key: "qty", label: "Qty", type: "number", editable: true, aggregation: "sum" }];
const firstCells = () => screen.getAllByRole("row").slice(1).map((r) => within(r).queryAllByRole("cell")[0]?.textContent);

describe("DataTable", () => {
  it("sorts numbers as numbers with empty cells last both ways", async () => {
    render(<DataTable data={rows} columns={columns} />);
    await userEvent.click(screen.getByRole("button", { name: "Qty" }));
    expect(firstCells()).toEqual(["Apple", "Lime", "Pear", "Fig"]);
    expect(screen.getByRole("columnheader", { name: /Qty/ })).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(screen.getByRole("button", { name: "Qty" }));
    expect(firstCells()).toEqual(["Pear", "Lime", "Apple", "Fig"]);
  });
  it("searches, and returns to the first page", async () => {
    render(<DataTable data={rows} columns={columns} pageSize={2} />);
    await userEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(firstCells()).toEqual(["Fig", "Lime"]);
    await userEvent.type(screen.getByRole("searchbox"), "pear");
    expect(firstCells()).toEqual(["Pear"]);
    await userEvent.clear(screen.getByRole("searchbox"));
    await userEvent.type(screen.getByRole("searchbox"), "null");
    expect(screen.getByText("No results found")).toBeInTheDocument();
  });
  it("keeps the selection on the row through sorting, and drops removed rows", async () => {
    const onSelectionChange = vi.fn();
    const { rerender } = render(<DataTable data={rows} columns={columns} enableRowSelection onSelectionChange={onSelectionChange} />);
    expect(onSelectionChange).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("checkbox", { name: "Select row 1" }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set(["a"]));
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(screen.getByRole("checkbox", { name: "Select row 4" })).toBeChecked();
    rerender(<DataTable data={rows.slice(1)} columns={columns} enableRowSelection onSelectionChange={onSelectionChange} />);
    expect(onSelectionChange).toHaveBeenLastCalledWith(new Set());
  });
  it("edits with the right type, cancels on Escape and returns focus", async () => {
    const onDataChange = vi.fn();
    const Wrap = () => {
      const [data, setData] = React.useState(rows);
      return <DataTable data={data} columns={columns} enableInlineEdit onDataChange={(d) => { onDataChange(d); setData(d); }} />;
    };
    render(<Wrap />);
    await userEvent.click(screen.getByRole("button", { name: "Edit Qty: 2" }));
    await userEvent.keyboard("99{Escape}");
    expect(onDataChange).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Edit Qty: 2" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await userEvent.clear(screen.getByRole("spinbutton", { name: "Edit Qty" }));
    await userEvent.keyboard("5{Enter}");
    expect(onDataChange).toHaveBeenCalledTimes(1);
    expect(onDataChange.mock.calls[0][0][1]).toEqual({ id: "b", name: "Apple", qty: 5 });
    expect(rows[1].qty).toBe(2);
    expect(screen.getByRole("button", { name: "Edit Qty: 5" })).toHaveFocus();
  });
  it("does not offer editing without onDataChange", () => {
    render(<DataTable data={rows} columns={columns} enableInlineEdit />);
    expect(screen.queryByRole("button", { name: /^Edit/ })).toBeNull();
  });
  it("sorts by a second column on shift-click only when allowed", () => {
    const { rerender } = render(<DataTable data={rows} columns={columns} />);
    const sorted = () => screen.getAllByRole("columnheader").filter((h) => h.getAttribute("aria-sort") !== "none").length;
    fireEvent.click(screen.getByRole("button", { name: "Name" }));
    fireEvent.click(screen.getByRole("button", { name: "Qty" }), { shiftKey: true });
    expect(sorted()).toBe(1);
    rerender(<DataTable data={rows} columns={columns} enableMultiSort />);
    fireEvent.click(screen.getByRole("button", { name: "Name" }), { shiftKey: true });
    expect(sorted()).toBe(2);
  });
  it("shows details and totals, and lines the footer up", async () => {
    const { container } = render(<DataTable data={rows} columns={columns} enableMasterDetail enableRowSelection enableAggregationFooter renderDetailPanel={(r) => `About ${r.name}`} />);
    await userEvent.click(screen.getByRole("button", { name: "Details for row 1" }));
    expect(screen.getByText("About Pear")).toBeInTheDocument();
    expect(container.querySelectorAll("tfoot td")).toHaveLength(container.querySelectorAll("thead th").length);
    expect(container.querySelector("tfoot")).toHaveTextContent("19");
  });
  it("hides a column but never the last one", async () => {
    render(<DataTable data={rows} columns={columns} />);
    await userEvent.click(screen.getByRole("button", { name: "Columns" }));
    await userEvent.click(screen.getByRole("menuitemcheckbox", { name: "Qty" }));
    expect(screen.getByRole("menuitemcheckbox", { name: "Name" })).toHaveAttribute("aria-disabled", "true");
  });
  it("treats empty cells as empty in filters", () => {
    expect(applyFilter(null, { column: "x", operator: "empty", value: "" })).toBe(true);
    expect(applyFilter(null, { column: "x", operator: "lt", value: "5" })).toBe(false);
  });
});

describe("DateRangePicker", () => {
  const empty: DateRange = { start: null, end: null };
  const open = async (name = "Range") => userEvent.click(screen.getByRole("button", { name }));
  const day = (n: string) => screen.getByRole("gridcell", { name: n });

  it("reports one complete range in order, whichever end is clicked first", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <Field label="Range"><DateRangePicker locale="en-US" presets={[]} startName="from" endName="to" defaultValue={{ start: new Date(2027, 2, 1), end: new Date(2027, 2, 3) }} onChange={onChange} /></Field>,
    );
    expect(screen.getByRole("button", { name: "Range" })).toHaveAccessibleDescription(/Mar 1\s–\s3, 2027/);
    await open();
    await userEvent.click(day("20"));
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.click(day("10"));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(container.querySelector<HTMLInputElement>('[name="from"]')!.value).toBe("2027-03-10");
    expect(container.querySelector<HTMLInputElement>('[name="to"]')!.value).toBe("2027-03-20");
    expect(screen.queryByRole("dialog")).toBeNull();
  });
  it("drops a half-picked range on close, and clears", async () => {
    const onChange = vi.fn();
    render(<DateRangePicker aria-label="Range" presets={[]} defaultValue={{ start: new Date(2027, 2, 1), end: new Date(2027, 2, 3) }} onChange={onChange} />);
    await open();
    await userEvent.click(day("20"));
    await userEvent.keyboard("{Escape}");
    expect(onChange).not.toHaveBeenCalled();
    await open();
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenCalledWith(empty);
  });
  it("stays as given when controlled, applies shortcuts and blocks ones outside the limits", async () => {
    const onChange = vi.fn();
    render(
      <DateRangePicker aria-label="Range" value={empty} onChange={onChange} placeholder="Any time" maxDate={new Date(2027, 2, 31)}
        presets={[{ label: "March", getValue: () => ({ start: new Date(2027, 2, 1), end: new Date(2027, 2, 31) }) }, { label: "April", getValue: () => ({ start: new Date(2027, 3, 1), end: new Date(2027, 3, 30) }) }]} />,
    );
    await open();
    expect(screen.getByRole("button", { name: "April" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "March" }));
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Any time")).toBeInTheDocument();
  });
  it("covers the whole last day with times on, and refuses an end before the start", async () => {
    const onChange = vi.fn();
    render(<DateRangePicker aria-label="Range" enableTime presets={[]} defaultValue={{ start: new Date(2027, 2, 1, 9), end: new Date(2027, 2, 1, 10) }} onChange={onChange} />);
    await open();
    const end = within(screen.getByRole("group", { name: "End time" }));
    fireEvent.keyDown(end.getAllByRole("spinbutton")[0], { key: "ArrowDown" });
    fireEvent.keyDown(end.getAllByRole("spinbutton")[0], { key: "ArrowDown" });
    expect(screen.getByRole("alert")).toHaveTextContent("The end is before the start.");
    expect(onChange.mock.calls.every(([r]) => r.end >= r.start)).toBe(true);
  });
  it("has date helpers that ignore time zones and clock changes", () => {
    expect(formatDate(new Date(2027, 0, 5, 0, 30), "iso")).toBe("2027-01-05");
    expect(formatDate(new Date(2027, 0, 5, 23, 30), "iso")).toBe("2027-01-05");
    expect(formatShortDate("2027-01-05")).toBe("Jan 5, 27");
    expect(daysDifference(new Date(2027, 2, 1), new Date(2027, 3, 1))).toBe(31);
    expect(daysDifference(new Date(2027, 9, 1), new Date(2027, 11, 1))).toBe(61);
  });
});

describe("FileUpload", () => {
  const file = (name: string, type: string, size = 10) => new File(["x".repeat(size)], name, { type });
  const input = (c: HTMLElement) => c.querySelector<HTMLInputElement>('input[type="file"]')!;
  const drop = (files: File[]) => fireEvent.drop(screen.getByRole("button", { name: /Drag & drop/ }), { dataTransfer: { files } });

  it("matches accept strings", () => {
    expect(matchesAccept(file("a.PNG", "image/png"), "image/*,.pdf")).toBe(true);
    expect(matchesAccept(file("a.pdf", ""), "image/*,.pdf")).toBe(true);
    expect(matchesAccept(file("a.exe", "application/x-msdownload"), "image/*,.pdf")).toBe(false);
    expect(matchesAccept(file("a.exe", ""), undefined)).toBe(true);
  });
  it("checks type, size and count on drop and explains each refusal", () => {
    const onFilesChange = vi.fn();
    const onFilesReject = vi.fn();
    render(<FileUpload accept=".txt" maxSize={20} maxFiles={1} onFilesChange={onFilesChange} onFilesReject={onFilesReject} />);
    drop([file("a.exe", ""), file("big.txt", "text/plain", 50), file("ok.txt", "text/plain"), file("extra.txt", "text/plain")]);
    expect(onFilesReject.mock.calls[0][0].map((r: { reason: string }) => r.reason)).toEqual(["type", "size", "count"]);
    expect(onFilesChange.mock.calls[0][0].map((f: File) => f.name)).toEqual(["ok.txt"]);
    expect(screen.getByRole("alert")).toHaveTextContent("big.txt: larger than 20 B");
    expect(screen.getByRole("alert")).toHaveTextContent("extra.txt: the limit is 1 file");
  });
  it("uploads with progress, shows the error, and retries", async () => {
    let attempt = 0;
    const onUpload = vi.fn(async (_f: File, { onProgress }: { onProgress: (n: number) => void }) => {
      onProgress(40);
      if (attempt++ === 0) throw new Error("No space left");
    });
    const { container } = render(<FileUpload onUpload={onUpload} />);
    await userEvent.upload(input(container), file("a.txt", "text/plain"));
    expect(await screen.findByText("No space left")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Retry a.txt" }));
    expect(await screen.findByText("Uploaded")).toBeInTheDocument();
    expect(onUpload).toHaveBeenCalledTimes(2);
  });
  it("aborts when a file is removed and when it unmounts", async () => {
    const signals: AbortSignal[] = [];
    const onUpload = (_f: File, { signal }: { signal: AbortSignal }) => { signals.push(signal); return new Promise(() => {}); };
    const { container, unmount } = render(<FileUpload onUpload={onUpload} />);
    await userEvent.upload(input(container), [file("a.txt", "text/plain"), file("b.txt", "text/plain")]);
    await userEvent.click(screen.getByRole("button", { name: "Remove a.txt" }));
    expect(signals.map((s) => s.aborted)).toEqual([true, false]);
    unmount();
    expect(signals[1].aborted).toBe(true);
  });
  it("replaces the file when only one is allowed, and is named by its label", async () => {
    const onFilesChange = vi.fn();
    const { container } = render(<Field label="CV"><FileUpload multiple={false} onFilesChange={onFilesChange} /></Field>);
    expect(screen.getByRole("button", { name: /^CV/ })).toBeInTheDocument();
    await userEvent.upload(input(container), file("a.txt", ""));
    await userEvent.upload(input(container), file("b.txt", ""));
    expect(onFilesChange.mock.lastCall![0].map((f: File) => f.name)).toEqual(["b.txt"]);
  });
});

describe("RichTextEditor", () => {
  const exec = vi.fn(() => true);
  beforeEach(() => { exec.mockClear(); document.execCommand = exec as typeof document.execCommand; document.queryCommandState = () => false; });
  const type = (html: string) => { const el = screen.getByRole("textbox", { name: "Body" }); el.innerHTML = html; fireEvent.input(el); return el; };

  it("sanitizes what it is given and what it reports", () => {
    const onChange = vi.fn();
    const { container } = render(<RichTextEditor aria-label="Body" name="body" defaultValue='<p onclick="x()">Hi</p><script>bad()</script>' onChange={onChange} />);
    expect(screen.getByRole("textbox", { name: "Body" }).innerHTML).toBe("<p>Hi</p>");
    type('<p>New <img src="x" onerror="bad()"></p>');
    expect(onChange.mock.lastCall![0]).not.toContain("onerror");
    expect(container.querySelector<HTMLInputElement>('[name="body"]')!.value).toBe(onChange.mock.lastCall![0]);
    type("<p><br></p>");
    expect(onChange).toHaveBeenLastCalledWith("");
  });
  it("leaves the DOM alone while typing, and follows changes from outside", () => {
    const Wrap = () => {
      const [v, setV] = React.useState("<p>One</p>");
      return <><RichTextEditor aria-label="Body" value={v} onChange={setV} /><button onClick={() => setV("<p>Reset</p>")}>reset</button></>;
    };
    render(<Wrap />);
    const el = type("<p>One two</p>");
    const node = el.firstChild;
    expect(screen.getByText("2 words")).toBeInTheDocument();
    expect(el.firstChild).toBe(node);
    fireEvent.click(screen.getByText("reset"));
    expect(el.innerHTML).toBe("<p>Reset</p>");
  });
  it("counts words across blocks", () => {
    render(<RichTextEditor aria-label="Body" defaultValue="<p>one</p><p>two &amp; three</p>" />);
    expect(screen.getByText("4 words")).toBeInTheDocument();
  });
  it("is one tab stop in the toolbar and moves with arrows", async () => {
    render(<RichTextEditor aria-label="Body" toolbar="minimal" />);
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Bold" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    expect(screen.getByRole("button", { name: "Italic" })).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(exec).toHaveBeenCalledWith("italic", false, undefined);
  });
  it("refuses unsafe links and completes bare domains", async () => {
    render(<RichTextEditor aria-label="Body" />);
    await userEvent.click(screen.getByRole("button", { name: "Link" }));
    const field = screen.getByRole("textbox", { name: "Link address" });
    await userEvent.type(field, "javascript:alert(1){Enter}");
    expect(screen.getByRole("alert")).toBeInTheDocument();
    await userEvent.clear(field);
    await userEvent.type(field, "example.com{Enter}");
    await waitFor(() => expect(exec).toHaveBeenCalledWith("insertHTML", false, '<a href="https://example.com">https://example.com</a>'));
  });
  it("keeps its link shortcut from reaching a page-wide one", () => {
    const pageShortcut = vi.fn();
    document.addEventListener("keydown", pageShortcut);
    render(<RichTextEditor aria-label="Body" />);
    fireEvent.keyDown(screen.getByRole("textbox", { name: "Body" }), { key: "k", ctrlKey: true });
    document.removeEventListener("keydown", pageShortcut);
    expect(screen.getByRole("textbox", { name: "Link address" })).toHaveFocus();
    expect(pageShortcut).not.toHaveBeenCalled();
  });
  it("cannot be edited when read-only or disabled", () => {
    const { rerender } = render(<RichTextEditor aria-label="Body" readOnly />);
    expect(screen.queryByRole("toolbar")).toBeNull();
    expect(screen.getByRole("textbox", { name: "Body" })).toHaveAttribute("contenteditable", "false");
    rerender(<RichTextEditor aria-label="Body" disabled />);
    expect(screen.getByRole("textbox", { name: "Body" })).toHaveAttribute("aria-disabled", "true");
  });
});
