import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const alertVariants = cva(
  "relative w-full rounded-lg border px-4 py-3 text-sm grid has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] grid-cols-[0_1fr] has-[>svg]:gap-x-3 gap-y-0.5 items-start [&>svg]:size-4 [&>svg]:translate-y-0.5 [&>svg]:text-current",
  {
    variants: {
      variant: {
        default: "bg-card text-card-foreground",
        destructive:
          "text-destructive bg-card [&>svg]:text-current *:data-[slot=alert-description]:text-destructive/90",
        success: "border-emerald-600/30 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200 *:data-[slot=alert-description]:text-emerald-900/90 dark:*:data-[slot=alert-description]:text-emerald-200/90",
        warning: "border-amber-600/30 bg-amber-50 text-amber-950 dark:bg-amber-950/40 dark:text-amber-100 *:data-[slot=alert-description]:text-amber-950/90 dark:*:data-[slot=alert-description]:text-amber-100/90",
        info: "border-sky-600/30 bg-sky-50 text-sky-950 dark:bg-sky-950/40 dark:text-sky-100 *:data-[slot=alert-description]:text-sky-950/90 dark:*:data-[slot=alert-description]:text-sky-100/90",
        primary: "border-primary/30 bg-primary/5 text-foreground [&>svg]:text-primary",
        muted: "border-transparent bg-muted text-foreground",
        outline: "bg-transparent text-foreground",
        accent: "border-l-4 border-l-primary bg-card text-card-foreground [&>svg]:text-primary",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function AlertBase({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

const Alert = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div"> & VariantProps<typeof alertVariants>, "ref">>(
  (props, ref) => AlertBase({ ...props, ref } as any),
);
Alert.displayName = "Alert";

function AlertTitleBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cn(
        "col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight",
        className,
      )}
      {...props}
    />
  );
}

const AlertTitle = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => AlertTitleBase({ ...props, ref } as any),
);
AlertTitle.displayName = "AlertTitle";

function AlertDescriptionBase({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cn(
        "text-muted-foreground col-start-2 grid justify-items-start gap-1 text-sm [&_p]:leading-relaxed",
        className,
      )}
      {...props}
    />
  );
}

const AlertDescription = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => AlertDescriptionBase({ ...props, ref } as any),
);
AlertDescription.displayName = "AlertDescription";

export { Alert, AlertTitle, AlertDescription };
