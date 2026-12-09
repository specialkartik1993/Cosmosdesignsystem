import * as React from "react";
import { Check } from "lucide-react";
import { Badge } from "./badge";
import { cn } from "./utils";

type PricingCardProps = Omit<React.ComponentProps<"div">, "title"> & {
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
  ({ className, name, price, period, description, features, action, featured = false, badge = "Most popular", ...props }, ref) => (
    <div
      ref={ref}
      data-slot="pricing-card"
      data-featured={featured || undefined}
      className={cn(
        "flex flex-col gap-5 rounded-2xl border bg-card p-6 text-card-foreground",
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

export { PricingCard };
