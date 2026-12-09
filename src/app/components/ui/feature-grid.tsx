import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const featureGridVariants = cva("grid gap-8", {
  variants: {
    columns: {
      2: "sm:grid-cols-2",
      3: "sm:grid-cols-2 lg:grid-cols-3",
      4: "sm:grid-cols-2 lg:grid-cols-4",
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
};

const FeatureItem = React.forwardRef<HTMLDivElement, FeatureItemProps>(
  ({ className, icon, title, description, ...props }, ref) => (
    <div ref={ref} data-slot="feature-item" className={cn("flex flex-col gap-2", className)} {...props}>
      {icon && (
        <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary" aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className="font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  ),
);
FeatureItem.displayName = "FeatureItem";

export { FeatureGrid, FeatureItem, featureGridVariants };
