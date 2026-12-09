import * as React from "react";
import { AlertTriangle, CheckCircle2, Info, OctagonAlert, X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const bannerVariants = cva("relative flex w-full items-start gap-3 rounded-lg border px-4 py-3 text-sm", {
  variants: {
    variant: {
      info: "border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-100",
      success: "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-100",
      warning: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100",
      danger: "border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100",
    },
  },
  defaultVariants: { variant: "info" },
});

const icons = { info: Info, success: CheckCircle2, warning: AlertTriangle, danger: OctagonAlert } as const;

type BannerProps = Omit<React.ComponentProps<"div">, "title"> &
  VariantProps<typeof bannerVariants> & {
    title?: React.ReactNode;
    /** Shows a close button and calls this when pressed. */
    onDismiss?: () => void;
    action?: React.ReactNode;
  };

/** Banner: page- or section-level message. `danger` and `warning` use role="alert"; others use role="status". */
const Banner = React.forwardRef<HTMLDivElement, BannerProps>(
  ({ className, variant = "info", title, children, onDismiss, action, ...props }, ref) => {
    const Icon = icons[variant ?? "info"];
    return (
      <div
        ref={ref}
        role={variant === "danger" || variant === "warning" ? "alert" : "status"}
        data-slot="banner"
        className={cn(bannerVariants({ variant }), className)}
        {...props}
      >
        <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        <div className="flex-1">
          {title && <p className="font-semibold">{title}</p>}
          {children && <div className={title ? "mt-0.5 opacity-90" : ""}>{children}</div>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
        {onDismiss && (
          <button type="button" aria-label="Dismiss" onClick={onDismiss} className="shrink-0 rounded-sm p-0.5 opacity-70 hover:opacity-100 focus-visible:ring-[3px] focus-visible:ring-ring/50 outline-none">
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  },
);
Banner.displayName = "Banner";

export { Banner, bannerVariants };
