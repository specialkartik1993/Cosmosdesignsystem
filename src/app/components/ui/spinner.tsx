import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const spinnerVariants = cva("animate-spin rounded-full border-solid border-current border-t-transparent", {
  variants: {
    size: {
      xs: "size-3 border-[1.5px]",
      sm: "size-4 border-2",
      md: "size-6 border-2",
      lg: "size-8 border-[3px]",
      xl: "size-12 border-4",
    },
    tone: {
      default: "text-primary",
      muted: "text-muted-foreground",
      inverted: "text-primary-foreground",
    },
  },
  defaultVariants: { size: "md", tone: "default" },
});

type SpinnerProps = Omit<React.ComponentProps<"span">, "children"> &
  VariantProps<typeof spinnerVariants> & {
    /** Accessible name announced to screen readers. */
    label?: string;
  };

/** Spinner: indeterminate loading indicator with an accessible label. */
const Spinner = React.forwardRef<HTMLSpanElement, SpinnerProps>(
  ({ className, size, tone, label = "Loading", ...props }, ref) => (
    <span
      ref={ref}
      role="status"
      aria-label={label}
      data-slot="spinner"
      className={cn(spinnerVariants({ size, tone }), className)}
      {...props}
    />
  ),
);
Spinner.displayName = "Spinner";

export { Spinner, spinnerVariants };
