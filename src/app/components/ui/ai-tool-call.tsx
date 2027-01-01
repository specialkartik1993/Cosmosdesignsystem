"use client";

import * as React from "react";
import { Ban, Check, ChevronRight, Clock, Loader2, Wrench, X } from "lucide-react";
import { Badge } from "./badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./collapsible";
import { cn } from "./utils";

type ToolCallStatus = "pending" | "running" | "success" | "error" | "cancelled";

type ToolCallProps = React.ComponentPropsWithoutRef<"div"> & {
  /** Tool name as the model called it, for example `search_orders`. */
  name: string;
  status?: ToolCallStatus;
  /** Arguments sent to the tool. Strings show as they are, anything else as formatted JSON. */
  args?: unknown;
  /** Value the tool returned. Strings show as they are, anything else as formatted JSON. */
  result?: unknown;
  /** Message shown when the call failed. */
  error?: React.ReactNode;
  /** How long the call took, in milliseconds. */
  durationMs?: number;
  /** Replaces the wrench icon. */
  icon?: React.ReactNode;
  open?: boolean;
  /** Starts open. Defaults to true for a call that has already failed. */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const STATUS: Record<ToolCallStatus, { label: string; variant: React.ComponentProps<typeof Badge>["variant"]; icon: React.ReactNode }> = {
  pending: { label: "Waiting", variant: "muted", icon: <Clock aria-hidden="true" /> },
  running: { label: "Running", variant: "info", icon: <Loader2 className="motion-safe:animate-spin" aria-hidden="true" /> },
  success: { label: "Done", variant: "success", icon: <Check aria-hidden="true" /> },
  error: { label: "Failed", variant: "outline-destructive", icon: <X aria-hidden="true" /> },
  cancelled: { label: "Cancelled", variant: "muted", icon: <Ban aria-hidden="true" /> },
};

function toText(value: unknown): string {
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value, (_k, v) => (typeof v === "bigint" ? v.toString() : v), 2) ?? String(value);
  } catch {
    return String(value); // circular structures
  }
}

function formatDuration(ms: number): string {
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;
}

function Payload({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="space-y-1">
      <div className="text-xs font-medium text-muted-foreground">{label}</div>
      <pre tabIndex={0} aria-label={label} role="region" className="max-h-64 overflow-auto rounded-md bg-muted p-3 font-mono text-xs whitespace-pre-wrap break-words outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
        {toText(value)}
      </pre>
    </div>
  );
}

/** ToolCall: one tool call made by an agent, with its status, arguments and result behind a disclosure. */
const ToolCall = React.forwardRef<HTMLDivElement, ToolCallProps>(
  ({ name, status = "pending", args, result, error, durationMs, icon, open, defaultOpen, onOpenChange, className, children, ...props }, ref) => {
    const s = STATUS[status];
    const hasDetails = args !== undefined || result !== undefined || error != null || children != null;
    const header = (
      <>
        <span className="text-muted-foreground [&_svg]:size-4" aria-hidden="true">{icon ?? <Wrench />}</span>
        <span className="min-w-0 truncate font-mono text-sm">{name}</span>
        <span className="ml-auto flex shrink-0 items-center gap-2">
          {durationMs !== undefined && <span className="text-xs text-muted-foreground tabular-nums">{formatDuration(durationMs)}</span>}
          <Badge variant={s.variant}>{s.icon}{s.label}</Badge>
        </span>
      </>
    );
    return (
      <Collapsible open={open} defaultOpen={defaultOpen ?? status === "error"} onOpenChange={onOpenChange} asChild>
        <div ref={ref} data-slot="tool-call" data-status={status} className={cn("rounded-lg border bg-card text-card-foreground", className)} {...props}>
          {hasDetails ? (
            <CollapsibleTrigger className="group flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              <ChevronRight className="size-4 shrink-0 text-muted-foreground motion-safe:transition-transform group-data-[state=open]:rotate-90" aria-hidden="true" />
              {header}
            </CollapsibleTrigger>
          ) : (
            <div className="flex items-center gap-2 px-3 py-2">{header}</div>
          )}
          <span role="status" className="sr-only">{`${name}: ${s.label}`}</span>
          {hasDetails && (
            <CollapsibleContent className="space-y-3 border-t p-3">
              {args !== undefined && <Payload label="Arguments" value={args} />}
              {error != null && <div className="text-sm text-destructive dark:text-red-400">{error}</div>}
              {result !== undefined && <Payload label="Result" value={result} />}
              {children}
            </CollapsibleContent>
          )}
        </div>
      </Collapsible>
    );
  },
);
ToolCall.displayName = "ToolCall";

export { ToolCall };
export type { ToolCallProps, ToolCallStatus };
