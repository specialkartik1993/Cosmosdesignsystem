import * as React from "react";
import { Check } from "lucide-react";
import { Badge } from "./badge";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const pricingCardVariants = cva("flex flex-col gap-5 p-6 text-card-foreground", {
  variants: {
    variant: {
      default: "rounded-2xl border bg-card",
      outline: "rounded-2xl border-2 bg-transparent",
      filled: "rounded-2xl border border-transparent bg-muted",
      gradient: "rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card",
      minimal: "rounded-none border-0 border-t-2 border-t-border bg-transparent px-0",
    },
    align: { start: "", center: "items-center text-center" },
  },
  defaultVariants: { variant: "default", align: "start" },
});

type PricingCardProps = Omit<React.ComponentProps<"div">, "title"> & VariantProps<typeof pricingCardVariants> & {
  name: string;
  price: string;
  /** e.g. "/month". */
  period?: string;
  description?: string;
  features: string[];
  /** Call-to-action, usually a full-width Button. */
  action: React.ReactNode;
  /** Visually emphasises the plan and shows a "Most popular" badge. */
  featured?: boolean;
  badge?: string;
};

/** PricingCard: one plan in a pricing table. Place several in a grid. */
const PricingCard = React.forwardRef<HTMLDivElement, PricingCardProps>(
  ({ className, name, price, period, description, features, action, featured = false, variant, align, badge = "Most popular", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="pricing-card"
      data-featured={featured || undefined}
      className={cn(
        pricingCardVariants({ variant, align }),
        featured && "border-primary shadow-lg ring-1 ring-primary",
        className,
      )}
      {...props}
    >
      <div className="space-y-1">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">{name}</h3>
          {featured && <Badge>{badge}</Badge>}
        </div>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <p className="flex items-baseline gap-1">
        <span className="text-4xl font-semibold tracking-tight">{price}</span>
        {period && <span className="text-sm text-muted-foreground">{period}</span>}
      </p>
      <ul className="flex-1 space-y-2 text-sm">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2">
            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{f}</span>
          </li>
        ))}
      </ul>
      {action}
    </div>
  ),
);
PricingCard.displayName = "PricingCard";

export { pricingCardVariants, PricingCard };
