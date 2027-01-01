"use client";

import * as React from "react";

/** Any design token from the stylesheet, without the leading `--`. */
type ThemeTokens = Partial<Record<"primary" | "primary-foreground" | "ring" | "accent" | "accent-foreground", string>> & { [token: string]: string | undefined };

type CosmosTheme = {
  label?: string;
  light: ThemeTokens;
  dark: ThemeTokens;
};

/**
 * Built-in colour themes. `cosmos` is the stylesheet's own default, so it overrides nothing.
 * Text on primary and on accent meets WCAG AA in both modes (checked by tests).
 */
const themes = {
  cosmos: { label: "Cosmos", light: {}, dark: {} },
  "cocoa-clay": {
    label: "Cocoa Clay",
    light: { primary: "#8a5a44", "primary-foreground": "#ffffff", ring: "#8a5a44", accent: "#ece0db", "accent-foreground": "#774d3a" },
    dark: { primary: "#c4a89b", "primary-foreground": "#0a0a0f", ring: "#c4a89b", accent: "#3d281e", "accent-foreground": "#c4a89b" },
  },
  "digital-lavender": {
    label: "Digital Lavender",
    light: { primary: "#7253d9", "primary-foreground": "#ffffff", ring: "#7253d9", accent: "#e3def6", "accent-foreground": "#5631d1" },
    dark: { primary: "#9783da", "primary-foreground": "#0a0a0f", ring: "#9783da", accent: "#2b186c", "accent-foreground": "#b8ace2" },
  },
  "aurora-mint": {
    label: "Aurora Mint",
    light: { primary: "#0d8365", "primary-foreground": "#ffffff", ring: "#0d8365", accent: "#c7f7ea", "accent-foreground": "#0b7157" },
    dark: { primary: "#23c59b", "primary-foreground": "#0a0a0f", ring: "#23c59b", accent: "#063a2c", "accent-foreground": "#65dabc" },
  },
  "solar-flare": {
    label: "Solar Flare",
    light: { primary: "#ca4b1c", "primary-foreground": "#ffffff", ring: "#ca4b1c", accent: "#f7ddd3", "accent-foreground": "#ae4018" },
    dark: { primary: "#d9744f", "primary-foreground": "#0a0a0f", ring: "#d9744f", accent: "#59210c", "accent-foreground": "#dfa28b" },
  },
  "deep-ocean": {
    label: "Deep Ocean",
    light: { primary: "#0e6ba8", "primary-foreground": "#ffffff", ring: "#0e6ba8", accent: "#cbe6f8", "accent-foreground": "#0c5c90" },
    dark: { primary: "#2895dc", "primary-foreground": "#0a0a0f", ring: "#2895dc", accent: "#062f4a", "accent-foreground": "#73b4e0" },
  },
  "matcha-sage": {
    label: "Matcha Sage",
    light: { primary: "#5a7d3a", "primary-foreground": "#ffffff", ring: "#5a7d3a", accent: "#e1ebd8", "accent-foreground": "#4d6c32" },
    dark: { primary: "#81a95c", "primary-foreground": "#0a0a0f", ring: "#81a95c", accent: "#28371a", "accent-foreground": "#a8c192" },
  },
  "berry-neon": {
    label: "Berry Neon",
    light: { primary: "#c026d3", "primary-foreground": "#ffffff", ring: "#c026d3", accent: "#f2d7f6", "accent-foreground": "#a521b5" },
    dark: { primary: "#d696de", "primary-foreground": "#0a0a0f", ring: "#d696de", accent: "#54115d", "accent-foreground": "#d696de" },
  },
  "ink-gold": {
    label: "Ink & Gold",
    light: { primary: "#24357f", "primary-foreground": "#ffffff", ring: "#24357f", accent: "#d1d6f0", "accent-foreground": "#1f2e6d" },
    dark: { primary: "#7f8dca", "primary-foreground": "#0a0a0f", ring: "#7f8dca", accent: "#101738", "accent-foreground": "#7f8dca" },
  },
  "rosewood": {
    label: "Rosewood",
    light: { primary: "#b4465c", "primary-foreground": "#ffffff", ring: "#b4465c", accent: "#f0dce0", "accent-foreground": "#9b3c4f" },
    dark: { primary: "#d1a3ad", "primary-foreground": "#0a0a0f", ring: "#d1a3ad", accent: "#4f1f28", "accent-foreground": "#d1a3ad" },
  },
} satisfies Record<string, CosmosTheme>;

type ThemeName = keyof typeof themes;
type ThemeMode = "light" | "dark" | "system";

type ThemeContextValue = {
  /** Name of the active theme, or "custom" when a theme object was passed. */
  theme: ThemeName | "custom";
  setTheme: (theme: ThemeName | CosmosTheme) => void;
  /** Undefined while the provider leaves light and dark to the app. */
  mode: ThemeMode | undefined;
  setMode: (mode: ThemeMode) => void;
  themes: typeof themes;
};

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = {
  children: React.ReactNode;
  /** Theme to start with: a built-in name, or your own tokens. */
  defaultTheme?: ThemeName | CosmosTheme;
  /**
   * Set this to let the provider manage the `dark` class on `<html>`.
   * Leave it out if the app already does, for example with next-themes.
   */
  defaultMode?: ThemeMode;
  /** localStorage key that remembers the choice. Nothing is stored without it. */
  storageKey?: string;
  /** CSP nonce for the style element. */
  nonce?: string;
};

function block(selector: string, tokens: ThemeTokens): string {
  const lines = Object.entries(tokens)
    // Values that could close the rule or the style element are dropped.
    .filter(([k, v]) => v !== undefined && /^[a-z0-9-]+$/i.test(k) && !/[;{}<>]/.test(v))
    .map(([k, v]) => `--${k}:${v}`);
  return lines.length ? `${selector}{${lines.join(";")}}` : "";
}

/** CSS for a theme. The doubled selectors outrank the stylesheet's `:root` and `.dark` whatever the load order. */
function themeToCss(theme: CosmosTheme): string {
  return block(":root:root", theme.light) + block(".dark.dark", theme.dark);
}

const isName = (t: unknown): t is ThemeName => typeof t === "string" && Object.prototype.hasOwnProperty.call(themes, t);
const isMode = (m: unknown): m is ThemeMode => m === "light" || m === "dark" || m === "system";

/** ThemeProvider: applies a colour theme to the whole page, including dialogs and popovers. Use one per app. */
function ThemeProvider({ children, defaultTheme = "cosmos", defaultMode, storageKey, nonce }: ThemeProviderProps) {
  const [theme, setThemeState] = React.useState<ThemeName | CosmosTheme>(defaultTheme);
  const [mode, setModeState] = React.useState<ThemeMode | undefined>(defaultMode);

  // Read after mount so server and client render the same markup.
  React.useEffect(() => {
    if (!storageKey) return;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null") as { theme?: unknown; mode?: unknown } | null;
      if (isName(saved?.theme)) setThemeState(saved.theme);
      if (isMode(saved?.mode)) setModeState(saved.mode);
    } catch {
      // Storage is blocked or holds something else: keep the defaults.
    }
  }, [storageKey]);

  const save = React.useCallback(
    (patch: { theme?: ThemeName; mode?: ThemeMode }) => {
      if (!storageKey) return;
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
        localStorage.setItem(storageKey, JSON.stringify({ ...(saved && typeof saved === "object" ? saved : {}), ...patch }));
      } catch {
        // Storage is blocked: the choice lasts until reload.
      }
    },
    [storageKey],
  );

  const setTheme = React.useCallback(
    (next: ThemeName | CosmosTheme) => {
      setThemeState(next);
      if (isName(next)) save({ theme: next }); // custom objects stay in the app's code
    },
    [save],
  );
  const setMode = React.useCallback(
    (next: ThemeMode) => {
      setModeState(next);
      save({ mode: next });
    },
    [save],
  );

  React.useEffect(() => {
    if (!mode) return;
    const root = document.documentElement;
    if (mode !== "system") {
      root.classList.toggle("dark", mode === "dark");
      return;
    }
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => root.classList.toggle("dark", query.matches);
    apply();
    query.addEventListener("change", apply);
    return () => query.removeEventListener("change", apply);
  }, [mode]);

  const css = themeToCss(typeof theme === "string" ? themes[theme] : theme);
  const context = React.useMemo<ThemeContextValue>(
    () => ({ theme: typeof theme === "string" ? theme : "custom", setTheme, mode, setMode, themes }),
    [theme, setTheme, mode, setMode],
  );
  return (
    <ThemeContext.Provider value={context}>
      {css && <style data-cosmos-theme="" nonce={nonce} dangerouslySetInnerHTML={{ __html: css }} />}
      {children}
    </ThemeContext.Provider>
  );
}

/** Reads and changes the theme. Must be used inside `ThemeProvider`. */
function useCosmosTheme(): ThemeContextValue {
  const context = React.useContext(ThemeContext);
  if (!context) throw new Error("useCosmosTheme must be used inside <ThemeProvider>");
  return context;
}

export { ThemeProvider, useCosmosTheme, themes };
export type { CosmosTheme, ThemeMode, ThemeName, ThemeProviderProps, ThemeTokens };
