import { afterEach, describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToString } from "react-dom/server";
import { ThemeProvider, themes, useCosmosTheme } from "../index";

const css = () => document.querySelector("style[data-cosmos-theme]")?.textContent ?? null;
function Controls() {
  const { theme, mode, setTheme, setMode } = useCosmosTheme();
  return <><output>{`${theme}/${mode}`}</output><button onClick={() => setTheme("rosewood")}>rose</button><button onClick={() => setMode("dark")}>dark</button></>;
}
afterEach(() => { localStorage.clear(); document.documentElement.className = ""; vi.restoreAllMocks(); });

function ratio(a: string, b: string) {
  const l = (h: string) => {
    const n = parseInt(h.slice(1), 16);
    const [r, g, bl] = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [l(a), l(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("theme tokens", () => {
  it.each(Object.entries(themes).filter(([id]) => id !== "cosmos"))("%s meets WCAG AA in light and dark", (_id, t) => {
    for (const [tokens, page] of [[t.light, "#ffffff"], [t.dark, "#0a0a0f"]] as [Record<string, string>, string][]) {
      expect(ratio(tokens.primary, tokens["primary-foreground"])).toBeGreaterThanOrEqual(4.5);
      expect(ratio(tokens.primary, page)).toBeGreaterThanOrEqual(4.5);
      expect(ratio(tokens.accent, tokens["accent-foreground"])).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe("ThemeProvider", () => {
  it("adds nothing for the default theme and leaves the dark class alone", () => {
    document.documentElement.classList.add("dark");
    render(<ThemeProvider><Controls /></ThemeProvider>);
    expect(css()).toBeNull();
    expect(document.documentElement).toHaveClass("dark");
    expect(screen.getByText("cosmos/undefined")).toBeInTheDocument();
  });
  it("switches, stores and restores the choice", async () => {
    const { unmount } = render(<ThemeProvider storageKey="k"><Controls /></ThemeProvider>);
    await userEvent.click(screen.getByText("rose"));
    await userEvent.click(screen.getByText("dark"));
    expect(css()).toContain(`--primary:${themes.rosewood.light.primary}`);
    expect(document.documentElement).toHaveClass("dark");
    unmount();
    render(<ThemeProvider storageKey="k"><Controls /></ThemeProvider>);
    expect(screen.getByText("rosewood/dark")).toBeInTheDocument();
  });
  it("ignores corrupt or unknown stored values", () => {
    for (const bad of ["{oops", '{"theme":"toString","mode":"x"}', '"str"']) {
      localStorage.setItem("k", bad);
      const { unmount } = render(<ThemeProvider storageKey="k"><Controls /></ThemeProvider>);
      expect(screen.getByText("cosmos/undefined")).toBeInTheDocument();
      unmount();
    }
  });
  it("drops custom values that could break out of the style element, and renders on the server", () => {
    const html = renderToString(<ThemeProvider defaultTheme={{ light: { primary: "#123456", ring: "red}</style><script>" }, dark: {} }}>x</ThemeProvider>);
    expect(html).toContain("--primary:#123456");
    expect(html).not.toContain("script");
  });
  it("explains a missing provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Controls />)).toThrow(/inside <ThemeProvider>/);
  });
});
