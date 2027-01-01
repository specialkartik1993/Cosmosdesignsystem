"use client";

import * as React from "react";
import { Label } from "./label";
import { cn } from "./utils";

/** Props a control needs to be tied to its field. */
type FieldControlProps = {
  id: string;
  "aria-labelledby": string;
  "aria-describedby"?: string;
  "aria-invalid"?: true;
  "aria-required"?: true;
};

type FieldProps = Omit<React.ComponentPropsWithoutRef<"div">, "children"> & {
  label: React.ReactNode;
  /** Help text under the control. */
  hint?: React.ReactNode;
  /** Error message. Marks the control invalid while set. */
  error?: React.ReactNode;
  required?: boolean;
  /** Shows "(optional)" after the label. */
  optional?: boolean;
  /** One control, or a function that receives the wiring props for a nested one such as `SelectTrigger`. */
  children: React.ReactElement | ((control: FieldControlProps) => React.ReactNode);
};

/** Field: label, hint and error around one control, with the ids and ARIA wired up. No form library needed. */
const Field = React.forwardRef<HTMLDivElement, FieldProps>(({ label, hint, error, required, optional, children, className, ...props }, ref) => {
  const auto = React.useId();
  const own = (typeof children === "function" ? {} : children.props) as { id?: string; "aria-describedby"?: string };
  const id = own.id ?? `${auto}-control`;
  const describedBy = [own["aria-describedby"], hint && `${auto}-hint`, error && `${auto}-error`].filter(Boolean).join(" ") || undefined;
  const control: FieldControlProps = {
    id,
    "aria-labelledby": `${auto}-label`,
    "aria-describedby": describedBy,
    ...(error ? { "aria-invalid": true as const } : {}),
    ...(required ? { "aria-required": true as const } : {}),
  };
  return (
    <div ref={ref} data-slot="field" data-invalid={error ? true : undefined} className={cn("grid gap-2", className)} {...props}>
      <Label id={`${auto}-label`} htmlFor={id}>
        {label}
        {required && <span aria-hidden="true" className="text-destructive dark:text-red-400">*</span>}
        {optional && !required && <span className="font-normal text-muted-foreground">(optional)</span>}
      </Label>
      {typeof children === "function" ? children(control) : React.cloneElement(children, control as Record<string, unknown>)}
      {hint && <p id={`${auto}-hint`} className="text-sm text-muted-foreground">{hint}</p>}
      {/* Always mounted, so the message is announced when it appears. */}
      <div aria-live="polite" className="empty:hidden">
        {error && <p id={`${auto}-error`} className="text-sm text-destructive dark:text-red-400">{error}</p>}
      </div>
    </div>
  );
});
Field.displayName = "Field";

export { Field };
export type { FieldProps, FieldControlProps };
