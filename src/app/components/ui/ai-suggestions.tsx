"use client";

import * as React from "react";
import type { PromptSuggestion } from "./ai-prompt";
import { Button } from "./button";
import { cn } from "./utils";

type PromptSuggestionsProps = Omit<React.ComponentPropsWithoutRef<"ul">, "onSelect" | "children"> & {
  /** Prompts to offer. Plain strings, or objects with an icon. */
  suggestions: (string | PromptSuggestion)[];
  /** Called with the prompt text. */
  onSelect: (text: string) => void;
  /** `wrap` flows onto new lines, `scroll` keeps one row, `stack` lists one per line. */
  layout?: "wrap" | "scroll" | "stack";
  disabled?: boolean;
  /** Accessible name for the list. */
  label?: string;
};

const LAYOUT = {
  wrap: "flex flex-wrap gap-2",
  scroll: "flex gap-2 overflow-x-auto p-1",
  stack: "flex flex-col items-stretch gap-2",
};

/** PromptSuggestions: starter or follow-up prompts shown as buttons. */
const PromptSuggestions = React.forwardRef<HTMLUListElement, PromptSuggestionsProps>(
  ({ suggestions, onSelect, layout = "wrap", disabled, label = "Suggested prompts", className, ...props }, ref) => {
    if (!suggestions.length) return null;
    return (
      <ul ref={ref} aria-label={label} data-slot="prompt-suggestions" className={cn(LAYOUT[layout], className)} {...props}>
        {suggestions.map((s, i) => {
          const item = typeof s === "string" ? { text: s } : s;
          return (
            <li key={`${i}-${item.text}`} className={cn(layout === "scroll" && "shrink-0")}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => onSelect(item.text)}
                className={cn(layout === "stack" ? "h-auto w-full justify-start py-2 text-left whitespace-normal" : "rounded-full", layout === "wrap" && "h-auto min-h-8 max-w-full whitespace-normal")}
              >
                {item.icon && <span aria-hidden="true">{item.icon}</span>}
                {item.text}
              </Button>
            </li>
          );
        })}
      </ul>
    );
  },
);
PromptSuggestions.displayName = "PromptSuggestions";

export { PromptSuggestions };
export type { PromptSuggestionsProps };
