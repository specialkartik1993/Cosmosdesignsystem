import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive:
          "border-transparent bg-destructive text-white [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline:
          "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground",
        success: "border-transparent bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200",
        warning: "border-transparent bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
        info: "border-transparent bg-sky-100 text-sky-900 dark:bg-sky-950 dark:text-sky-200",
        soft: "border-transparent bg-primary/10 text-primary",
        muted: "border-transparent bg-muted text-muted-foreground",
        "success-solid": "border-transparent bg-emerald-700 text-white",
        "warning-solid": "border-transparent bg-amber-500 text-amber-950",
        "info-solid": "border-transparent bg-sky-700 text-white",
        "outline-success": "border-emerald-600/40 text-emerald-800 dark:text-emerald-300",
        "outline-warning": "border-amber-600/40 text-amber-800 dark:text-amber-300",
        "outline-info": "border-sky-600/40 text-sky-800 dark:text-sky-300",
        "outline-destructive": "border-destructive/40 text-destructive dark:text-red-400",
        gradient: "border-transparent bg-gradient-to-r from-primary to-primary/85 text-primary-foreground",
      },
      size: {
        sm: "px-1.5 py-0 text-[10px]",
        md: "",
        lg: "px-3 py-1 text-sm",
        xl: "px-4 py-1.5 text-base",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  },
);

function BadgeBase({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      data-slot="badge"
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    />
  );
}

const Badge = React.forwardRef<React.ElementRef<"span">, Omit<React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }, "ref">>(
  (props, ref) => BadgeBase({ ...props, ref } as any),
);
Badge.displayName = "Badge";

export { Badge, badgeVariants };
