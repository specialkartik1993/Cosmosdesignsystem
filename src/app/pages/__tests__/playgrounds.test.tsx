import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor, fireEvent, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";

vi.mock("../../a2ui/llm", () => ({
  buildSystemPrompt: () => "",
  // Hangs until aborted, like a real streaming request.
  streamAnthropic: (_m: unknown, opts: { signal: AbortSignal }) =>
    new Promise((_, reject) => opts.signal.addEventListener("abort", () => reject(new DOMException("This operation was aborted", "AbortError")))),
}));

import { Playground } from "../examples/Playground";
import { A2uiPlayground } from "../ai/A2uiPlayground";

describe("Playground share and copy", () => {
  beforeEach(() => { window.history.replaceState({}, "", "/examples/playground"); });
  afterEach(() => vi.unstubAllGlobals());

  it("Share works with non-Latin text and restores it from the URL", async () => {
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: vi.fn().mockResolvedValue(undefined) } });
    const { unmount } = render(<MemoryRouter><Playground /></MemoryRouter>);
    fireEvent.change(screen.getByLabelText("Text input"), { target: { value: "नमस्ते ✓" } });
    await userEvent.click(screen.getByRole("button", { name: /share/i }));
    expect(await screen.findByText("Copied URL!")).toBeInTheDocument();
    expect(new URL(window.location.href).searchParams.get("p")).toBeTruthy();
    unmount();
    render(<MemoryRouter><Playground /></MemoryRouter>);
    expect(screen.getByLabelText("Text input")).toHaveValue("नमस्ते ✓");
  });

  it("reports a failed copy instead of claiming success, and Share still updates the address bar", async () => {
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText: vi.fn().mockRejectedValue(new Error("denied")) } });
    render(<MemoryRouter><Playground /></MemoryRouter>);
    await userEvent.click(screen.getByRole("button", { name: /^copy$/i }));
    expect(await screen.findByText("Copy failed")).toBeInTheDocument();
    expect(screen.queryByText("Copied!")).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /share/i }));
    await waitFor(() => expect(screen.getAllByText("Copy failed").length).toBeGreaterThan(0));
    expect(new URL(window.location.href).searchParams.get("c")).toBe("Button");
  });
});

describe("A2UI playground", () => {
  it("Stop reports 'Stopped', not a raw AbortError", async () => {
    render(<A2uiPlayground />);
    await userEvent.type(screen.getByLabelText("Anthropic API key"), "sk-ant-test");
    await userEvent.click(screen.getByRole("button", { name: /generate ui/i }));
    await userEvent.click(await screen.findByRole("button", { name: /^stop$/i }));
    await waitFor(() => expect(screen.getByText("Stopped")).toBeInTheDocument());
    expect(screen.queryByText(/aborted/i)).toBeNull();
  });

  it("Render cancels a replay in progress (no stale chunks land afterwards)", async () => {
    render(<A2uiPlayground />);
    await userEvent.click(screen.getByRole("button", { name: /replay as stream/i }));
    await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
    await userEvent.click(screen.getByRole("button", { name: /^render$/i }));
    await act(async () => { await new Promise((r) => setTimeout(r, 400)); });
    // A stale replay feeding an already-created surface would raise a processing error banner.
    expect(screen.queryByText(/already exists|duplicate|exists/i)).toBeNull();
    expect(screen.getByRole("heading", { name: "Create your account" })).toBeInTheDocument();
  });

  it("a new replay cancels the previous one", async () => {
    render(<A2uiPlayground />);
    const replay = screen.getByRole("button", { name: /replay as stream/i });
    await userEvent.click(replay);
    await act(async () => { await new Promise((r) => setTimeout(r, 60)); });
    await userEvent.click(replay);
    await act(async () => { await new Promise((r) => setTimeout(r, 1500)); });
    expect(screen.queryByText(/already exists|exists/i)).toBeNull();
    expect(screen.getByRole("heading", { name: "Create your account" })).toBeInTheDocument();
  });
});
