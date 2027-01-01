"use client";

import * as React from "react";
import { Check, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { Badge } from "./badge";
import { Button } from "./button";
import { cn } from "./utils";

type ApprovalStatus = "pending" | "approved" | "denied";
type ApprovalRisk = "low" | "medium" | "high";

type ApprovalCardProps = Omit<React.ComponentPropsWithoutRef<"div">, "title"> & {
  /** What the agent wants to do, for example "Delete 3 files". */
  title: React.ReactNode;
  description?: React.ReactNode;
  risk?: ApprovalRisk;
  /** Facts the person needs to decide, such as the target or the cost. */
  details?: { label: string; value: React.ReactNode }[];
  /** Unified-diff text. Lines starting with + or - are highlighted. */
  diff?: string;
  /** Set to control the outcome. Left out, the card tracks it. */
  status?: ApprovalStatus;
  /** May return a promise: the buttons lock until it settles, and a rejection keeps the card open. */
  onApprove?: () => void | Promise<unknown>;
  onDeny?: () => void | Promise<unknown>;
  approveLabel?: string;
  denyLabel?: string;
};

const RISK: Record<ApprovalRisk, { label: string; variant: React.ComponentProps<typeof Badge>["variant"] }> = {
  low: { label: "Low risk", variant: "muted" },
  medium: { label: "Medium risk", variant: "warning" },
  high: { label: "High risk", variant: "outline-destructive" },
};

/** ApprovalCard: asks a person to approve or deny an agent's action before it runs. */
const ApprovalCard = React.forwardRef<HTMLDivElement, ApprovalCardProps>(
  ({ title, description, risk = "medium", details, diff, status, onApprove, onDeny, approveLabel = "Approve", denyLabel = "Deny", className, children, ...props }, ref) => {
    const titleId = React.useId();
    const descriptionId = React.useId();
    const [inner, setInner] = React.useState<ApprovalStatus>("pending");
    const [busy, setBusy] = React.useState<"approved" | "denied" | null>(null);
    const [failed, setFailed] = React.useState(false);
    const outcomeRef = React.useRef<HTMLParagraphElement>(null);
    const decidedHere = React.useRef(false);
    const locked = React.useRef(false); // state alone would let a fast double click through
    const current = status ?? inner;

    const decide = async (next: "approved" | "denied", action?: () => void | Promise<unknown>) => {
      if (locked.current) return;
      locked.current = true;
      setFailed(false);
      setBusy(next);
      try {
        await action?.();
        decidedHere.current = true;
        setInner(next);
      } catch {
        setFailed(true);
      } finally {
        locked.current = false;
        setBusy(null);
      }
    };

    // The buttons disappear once decided, so move focus to the outcome rather than dropping it.
    React.useEffect(() => {
      if (current !== "pending" && decidedHere.current) outcomeRef.current?.focus();
    }, [current]);

    return (
      <div
        ref={ref}
        role="group"
        aria-labelledby={titleId}
        aria-describedby={description ? descriptionId : undefined}
        data-slot="approval-card"
        data-status={current}
        className={cn("space-y-3 rounded-lg border bg-card p-4 text-card-foreground", className)}
        {...props}
      >
        <div className="flex items-start gap-3">
          {risk === "low" ? <ShieldCheck className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" /> : <ShieldAlert className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden="true" />}
          <div className="min-w-0 flex-1 space-y-1">
            <div id={titleId} className="text-sm font-medium">{title}</div>
            {description && <div id={descriptionId} className="text-sm text-muted-foreground">{description}</div>}
          </div>
          <Badge variant={RISK[risk].variant}>{RISK[risk].label}</Badge>
        </div>

        {details && details.length > 0 && (
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
            {details.map((d) => (
              <React.Fragment key={d.label}>
                <dt className="text-muted-foreground">{d.label}</dt>
                <dd className="min-w-0 break-words">{d.value}</dd>
              </React.Fragment>
            ))}
          </dl>
        )}

        {diff && (
          <pre tabIndex={0} role="region" aria-label="Proposed changes" className="max-h-64 overflow-auto rounded-md bg-muted py-2 font-mono text-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
            {diff.replace(/\n$/, "").split("\n").map((line, i) => (
              <span
                key={i}
                className={cn(
                  "block px-3 whitespace-pre-wrap break-words",
                  line.startsWith("+") && "bg-emerald-500/15",
                  line.startsWith("-") && "bg-red-500/15",
                )}
              >
                {line || " "}
              </span>
            ))}
          </pre>
        )}

        {children}

        {current === "pending" ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant={risk === "high" ? "destructive" : "default"} loading={busy === "approved"} disabled={busy !== null} onClick={() => decide("approved", onApprove)}>
              {approveLabel}
            </Button>
            <Button type="button" size="sm" variant="outline" loading={busy === "denied"} disabled={busy !== null} onClick={() => decide("denied", onDeny)}>
              {denyLabel}
            </Button>
            {failed && <p role="alert" className="text-sm text-destructive dark:text-red-400">That didn&apos;t go through. Try again.</p>}
          </div>
        ) : (
          <p ref={outcomeRef} tabIndex={-1} role="status" className="flex items-center gap-1.5 text-sm font-medium outline-none">
            {current === "approved" ? <Check className="size-4" aria-hidden="true" /> : <X className="size-4" aria-hidden="true" />}
            {current === "approved" ? "Approved" : "Denied"}
          </p>
        )}
      </div>
    );
  },
);
ApprovalCard.displayName = "ApprovalCard";

export { ApprovalCard };
export type { ApprovalCardProps, ApprovalRisk, ApprovalStatus };
