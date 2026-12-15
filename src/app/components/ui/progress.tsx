"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const progressTrack = cva("relative w-full overflow-hidden rounded-full", {
  variants: {
    variant: {
      default: "bg-primary/20",
      success: "bg-emerald-600/20",
      warning: "bg-amber-500/20",
      destructive: "bg-destructive/20",
      info: "bg-sky-600/20",
      gradient: "bg-primary/15",
    },
    size: { xs: "h-1", sm: "h-1.5", md: "h-2", lg: "h-3", xl: "h-4" },
  },
  defaultVariants: { variant: "default", size: "md" },
});

const progressBar = {
  default: "bg-primary",
  success: "bg-emerald-600",
  warning: "bg-amber-500",
  destructive: "bg-destructive",
  info: "bg-sky-600",
  gradient: "bg-gradient-to-r from-primary to-primary/60",
} as const;

function ProgressBase({
  className,
  value,
  variant = "default",
  size,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & VariantProps<typeof progressTrack>) {
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      className={cn(progressTrack({ variant, size }), className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn("h-full w-full flex-1 transition-all", progressBar[variant ?? "default"])}
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

const Progress = React.forwardRef<React.ElementRef<typeof ProgressPrimitive.Root>, Omit<React.ComponentProps<typeof ProgressPrimitive.Root>, "ref"> & VariantProps<typeof progressTrack>>(
  (props, ref) => ProgressBase({ ...props, ref } as any),
);
Progress.displayName = "Progress";

export { Progress, progressTrack as progressVariants };
