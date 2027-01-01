import * as React from "react";
import { describe, it, expect, vi, afterEach } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApprovalCard, AttachmentChip, Citation, CitationList, PromptSuggestions, Reasoning, ToolCall } from "../index";

describe("ToolCall", () => {
  it("shows the status and reveals arguments and result on click", async () => {
    render(<ToolCall name="search" status="success" durationMs={1500} args={{ q: "x" }} result="3 rows" />);
    const trigger = screen.getByRole("button", { name: /search.*1\.5 s.*Done/ });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await userEvent.click(trigger);
    expect(screen.getByRole("region", { name: "Arguments" })).toHaveTextContent('"q": "x"');
    expect(screen.getByRole("region", { name: "Result" })).toHaveTextContent("3 rows");
  });
  it("opens a failed call, and has no button when there is nothing to show", () => {
    const { rerender } = render(<ToolCall name="a" status="error" error="Timed out" />);
    expect(screen.getByText("Timed out")).toBeInTheDocument();
    rerender(<ToolCall key="b" name="b" status="running" />);
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.getByRole("status")).toHaveTextContent("b: Running");
  });
  it("survives circular and bigint payloads", () => {
    const loop: Record<string, unknown> = {};
    loop.self = loop;
    render(<ToolCall name="a" defaultOpen args={loop} result={{ n: 10n }} />);
    expect(screen.getByRole("region", { name: "Result" })).toHaveTextContent('"n": "10"');
  });
});

describe("Reasoning", () => {
  afterEach(() => vi.useRealTimers());
  it("opens while streaming, then collapses with the measured time", () => {
    vi.useFakeTimers();
    const { rerender } = render(<Reasoning streaming>step one</Reasoning>);
    expect(screen.getByText("step one")).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(12_000); });
    rerender(<Reasoning streaming={false}>step one</Reasoning>);
    expect(screen.getByRole("button", { name: "Thought for 12s" })).toHaveAttribute("aria-expanded", "false");
  });
  it("stays as the reader left it", async () => {
    const { rerender } = render(<Reasoning streaming>step</Reasoning>);
    await userEvent.click(screen.getByRole("button"));
    await userEvent.click(screen.getByRole("button"));
    rerender(<Reasoning streaming={false} duration={3}>step</Reasoning>);
    expect(screen.getByRole("button", { name: "Thought for 3s" })).toHaveAttribute("aria-expanded", "true");
  });
});

describe("Citation", () => {
  it("links http sources safely and never links other schemes", () => {
    render(
      <>
        <Citation index={1} source={{ title: "Good", url: "https://www.example.com/a" }} />
        <CitationList sources={[{ title: "Good", url: "https://www.example.com/a" }, { title: "Bad", url: "javascript:alert(1)" }]} />
        <Citation index={2} source={{ title: "Bad", url: "javascript:alert(1)" }} />
      </>,
    );
    expect(screen.getByRole("link", { name: "Source 1: Good" })).toHaveAttribute("rel", "noopener noreferrer");
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(document.querySelector('[href^="javascript"]')).toBeNull();
    expect(screen.getByRole("note", { name: "Source 2: Bad" })).toBeInTheDocument();
  });
});

describe("ApprovalCard", () => {
  it("locks while a promise is pending, ignores a double click, then focuses the outcome", async () => {
    let finish!: () => void;
    const onApprove = vi.fn(() => new Promise<void>((r) => { finish = r; }));
    render(<ApprovalCard title="Delete files" risk="high" onApprove={onApprove} />);
    expect(screen.getByRole("group", { name: "Delete files" })).toBeInTheDocument();
    await userEvent.dblClick(screen.getByRole("button", { name: /approve/i }));
    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Deny" })).toBeDisabled();
    await act(async () => finish());
    expect(screen.getByText("Approved")).toHaveFocus();
    expect(screen.queryByRole("button")).toBeNull();
  });
  it("stays open when the action fails", async () => {
    render(<ApprovalCard title="Pay" onApprove={() => Promise.reject(new Error("no"))} />);
    await userEvent.click(screen.getByRole("button", { name: "Approve" }));
    expect(await screen.findByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Approve" })).toBeEnabled();
  });
  it("follows a controlled status", async () => {
    const onDeny = vi.fn();
    const { rerender } = render(<ApprovalCard title="Pay" status="pending" onDeny={onDeny} />);
    await userEvent.click(screen.getByRole("button", { name: "Deny" }));
    expect(onDeny).toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Deny" })).toBeInTheDocument();
    rerender(<ApprovalCard title="Pay" status="denied" onDeny={onDeny} />);
    expect(screen.getByText("Denied")).toBeInTheDocument();
  });
});

describe("PromptSuggestions and AttachmentChip", () => {
  it("sends the prompt text", async () => {
    const onSelect = vi.fn();
    render(<PromptSuggestions suggestions={["One", { text: "Two", icon: <svg /> }]} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole("button", { name: "Two" }));
    expect(onSelect).toHaveBeenCalledWith("Two");
  });
  it("shows size, progress and errors, with named actions", async () => {
    const onRetry = vi.fn();
    const onRemove = vi.fn();
    const { rerender } = render(<AttachmentChip name="a.pdf" size={1536} />);
    expect(screen.getByText("1.5 KB")).toBeInTheDocument();
    rerender(<AttachmentChip name="a.pdf" size={1023.99 * 1024} />);
    expect(screen.getByText("1.0 MB")).toBeInTheDocument();
    rerender(<AttachmentChip name="a.pdf" status="uploading" progress={140} />);
    expect(screen.getByText("Uploading 100%")).toBeInTheDocument();
    rerender(<AttachmentChip name="a.pdf" status="error" error="Too large" onRetry={onRetry} onRemove={onRemove} />);
    await userEvent.click(screen.getByRole("button", { name: "Retry a.pdf" }));
    await userEvent.click(screen.getByRole("button", { name: "Remove a.pdf" }));
    await waitFor(() => expect(onRetry).toHaveBeenCalled());
    expect(onRemove).toHaveBeenCalled();
  });
});
