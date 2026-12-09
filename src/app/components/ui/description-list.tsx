import * as React from "react";
import { cn } from "./utils";

type DescriptionItem = { term: string; details: React.ReactNode };

type DescriptionListProps = Omit<React.ComponentProps<"dl">, "children"> & {
  items: DescriptionItem[];
  /** "stacked" puts the term above details; "inline" uses two columns. */
  layout?: "stacked" | "inline";
};

/** DescriptionList: key-value pairs (profile fields, metadata, order summaries). Renders a semantic <dl>. */
const DescriptionList = React.forwardRef<HTMLDListElement, DescriptionListProps>(
  ({ className, items, layout = "inline", ...props }, ref) => (
    <dl ref={ref} data-slot="description-list" className={cn("divide-y", className)} {...props}>
      {items.map((item) => (
        <div
          key={item.term}
          className={cn("py-3 text-sm", layout === "inline" ? "grid grid-cols-3 gap-4" : "flex flex-col gap-1")}
        >
          <dt className="text-muted-foreground">{item.term}</dt>
          <dd className={cn("font-medium", layout === "inline" && "col-span-2")}>{item.details}</dd>
        </div>
      ))}
    </dl>
  ),
);
DescriptionList.displayName = "DescriptionList";

export { DescriptionList };
export type { DescriptionItem };
