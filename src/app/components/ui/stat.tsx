import * as React from "react";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const trendVariants = cva("inline-flex items-center gap-0.5 text-xs font-medium", {
  variants: {
    trend: {
      up: "text-emerald-700 dark:text-emerald-400",
      down: "text-red-700 dark:text-red-400",
      neutral: "text-muted-foreground",
    },
  },
  defaultVariants: { trend: "neutral" },
});

type StatProps = Omit<React.ComponentProps<"div">, "children"> &
  VariantProps<typeof trendVariants> & {
    label: string;
    value: React.ReactNode;
    /** Change text, e.g. "+12.5%". */
    delta?: string;
    /** Secondary line, e.g. "vs last month". */
    description?: string;
    icon?: React.ReactNode;
  };

const trendIcons = { up: ArrowUpRight, down: ArrowDownRight, neutral: ArrowRight } as const;

/** Stat: a single KPI with label, value, optional trend and icon. */
const Stat = React.forwardRef<HTMLDivElement, StatProps>(
  ({ className, label, value, delta, description, icon, trend = "neutral", ...props }, ref) => {
    const TrendIcon = trendIcons[trend ?? "neutral"];
    return (
      <div
        ref={ref}
        data-slot="stat"
        className={cn("flex flex-col gap-1.5 rounded-xl border bg-card p-5 text-card-foreground", className)}
        {...props}
      >
        <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span>{label}</span>
          {icon && <span aria-hidden="true">{icon}</span>}
        </div>
        <div className="text-3xl font-semibold tracking-tight">{value}</div>
        {(delta || description) && (
          <div className="flex items-center gap-2">
            {delta && (
              <span className={trendVariants({ trend })}>
                <TrendIcon className="size-3.5" aria-hidden="true" />
                <span className="sr-only">{trend === "up" ? "Increased by" : trend === "down" ? "Decreased by" : "Change"}</span>
                {delta}
              </span>
            )}
            {description && <span className="text-xs text-muted-foreground">{description}</span>}
          </div>
        )}
      </div>
    );
  },
);
Stat.displayName = "Stat";

/** StatGroup: responsive grid of Stat cards. */
const StatGroup = React.forwardRef<HTMLDivElement, React.ComponentProps<"div">>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      data-slot="stat-group"
      className={cn("grid gap-4 sm:grid-cols-2 lg:grid-cols-4", className)}
      {...props}
    />
  ),
);
StatGroup.displayName = "StatGroup";

export { Stat, StatGroup, trendVariants };
