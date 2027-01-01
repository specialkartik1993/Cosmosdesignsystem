"use client";

import * as React from "react";
import { Brain, ChevronRight } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { cn } from "./utils";

type ReasoningProps = React.ComponentPropsWithoutRef<"div"> & {
  /** True while the model is still thinking. Opens the trace, then closes it when thinking ends. */
  streaming?: boolean;
  /** Thinking time in seconds. Measured from `streaming` when left out. */
  duration?: number;
  /** Starts open. Defaults to the value of `streaming`. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

/** Reasoning: a model's thinking trace. Open while it streams, then collapses to "Thought for 12s". */
const Reasoning = React.forwardRef<HTMLDivElement, ReasoningProps>(
  ({ streaming = false, duration, defaultOpen, onOpenChange, className, children, ...props }, ref) => {
    const [open, setOpen] = React.useState(defaultOpen ?? streaming);
    const [measured, setMeasured] = React.useState<number | undefined>();
    const startedAt = React.useRef<number | null>(null);
    const touched = React.useRef(false); // once the reader opens or closes it, leave it alone

    React.useEffect(() => {
      if (streaming) {
        startedAt.current = Date.now();
        setMeasured(undefined);
        if (!touched.current) setOpen(true);
      } else if (startedAt.current !== null) {
        setMeasured(Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)));
        startedAt.current = null;
        if (!touched.current) setOpen(false);
      }
    }, [streaming]);

    const seconds = duration ?? measured;
    const label = streaming ? "Thinking…" : seconds !== undefined ? `Thought for ${Math.round(seconds)}s` : "Thoughts";
    return (
      <Collapsible
        open={open}
        onOpenChange={(next) => {
          touched.current = true;
          setOpen(next);
          onOpenChange?.(next);
        }}
        asChild
      >
        <div ref={ref} data-slot="reasoning" data-streaming={streaming || undefined} className={cn("text-sm", className)} {...props}>
          <CollapsibleTrigger className="group inline-flex items-center gap-2 rounded-md py-1 pr-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50">
            <Brain className={cn("size-4", streaming && "motion-safe:animate-pulse")} aria-hidden="true" />
            <span>{label}</span>
            <ChevronRight className="size-4 motion-safe:transition-transform group-data-[state=open]:rotate-90" aria-hidden="true" />
          </CollapsibleTrigger>
          <span role="status" className="sr-only">{label}</span>
          <CollapsibleContent className="mt-1 ml-2 border-l-2 pl-4 whitespace-pre-wrap text-muted-foreground">{children}</CollapsibleContent>
        </div>
      </Collapsible>
    );
  },
);
Reasoning.displayName = "Reasoning";

export { Reasoning };
export type { ReasoningProps };
