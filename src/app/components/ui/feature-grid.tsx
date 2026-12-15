import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const featureGridVariants = cva("grid gap-8", {
  variants: {
    columns: {
      2: "sm:grid-cols-2",
      3: "sm:grid-cols-2 lg:grid-cols-3",
      4: "sm:grid-cols-2 lg:grid-cols-4",
      1: "grid-cols-1",
      5: "sm:grid-cols-2 lg:grid-cols-5",
      6: "sm:grid-cols-3 lg:grid-cols-6",
    },
  },
  defaultVariants: { columns: 3 },
});

type FeatureGridProps = React.ComponentProps<"div"> & VariantProps<typeof featureGridVariants>;

/** FeatureGrid: responsive grid of FeatureItem for marketing and overview sections. */
const FeatureGrid = React.forwardRef<HTMLDivElement, FeatureGridProps>(
  ({ className, columns, ...props }, ref) => (
    <div ref={ref} data-slot="feature-grid" className={cn(featureGridVariants({ columns }), className)} {...props} />
  ),
);
FeatureGrid.displayName = "FeatureGrid";

type FeatureItemProps = Omit<React.ComponentProps<"div">, "title"> & {
  icon?: React.ReactNode;
  title: string;
  description: string;
  /** "card" boxes the item, "inline" puts the icon beside the text, "centered" centres everything. */
  variant?: "default" | "card" | "inline" | "centered";
};

const FeatureItem = React.forwardRef<HTMLDivElement, FeatureItemProps>(
  ({ className, icon, title, description, variant = "default", ...props }, ref) => (
    <div ref={ref} data-slot="feature-item" className={cn(
        "flex flex-col gap-2",
        variant === "card" && "rounded-xl border bg-card p-5",
        variant === "inline" && "flex-row items-start gap-4",
        variant === "centered" && "items-center text-center",
        className,
      )} {...props}>
      {icon && (
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary" aria-hidden="true">
          {icon}
        </div>
      )}
      <div className={cn("flex flex-col gap-2", variant === "inline" && "gap-1")}>
        <h3 className="font-semibold">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  ),
);
FeatureItem.displayName = "FeatureItem";

export { FeatureGrid, FeatureItem, featureGridVariants };
