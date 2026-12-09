import * as React from "react";
import { Check } from "lucide-react";
import { cn } from "./utils";

type StepperStep = { id: string; title: string; description?: string };

type StepperProps = Omit<React.ComponentProps<"nav">, "children"> & {
  steps: StepperStep[];
  /** Zero-based index of the current step. */
  current: number;
  orientation?: "horizontal" | "vertical";
};

/** Stepper: progress through a multi-step flow. Completed steps show a check. */
const Stepper = React.forwardRef<HTMLElement, StepperProps>(
  ({ className, steps, current, orientation = "horizontal", ...props }, ref) => (
    <nav ref={ref} aria-label="Progress" data-slot="stepper" className={className} {...props}>
      <ol className={cn("flex gap-4", orientation === "vertical" ? "flex-col" : "items-start")}>
        {steps.map((step, i) => {
          const status = i < current ? "complete" : i === current ? "current" : "upcoming";
          return (
            <li
              key={step.id}
              data-status={status}
              aria-current={status === "current" ? "step" : undefined}
              className={cn("flex gap-3", orientation === "horizontal" && "flex-1")}
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-sm font-medium",
                  status === "complete" && "border-primary bg-primary text-primary-foreground",
                  status === "current" && "border-primary text-primary",
                  status === "upcoming" && "border-border text-muted-foreground",
                )}
              >
                {status === "complete" ? <Check className="size-4" aria-hidden="true" /> : i + 1}
              </span>
              <span className="flex flex-col">
                <span className={cn("text-sm font-medium", status === "upcoming" && "text-muted-foreground")}>
                  {step.title}
                  <span className="sr-only"> ({status})</span>
                </span>
                {step.description && <span className="text-xs text-muted-foreground">{step.description}</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  ),
);
Stepper.displayName = "Stepper";

export { Stepper };
export type { StepperStep, StepperProps };
