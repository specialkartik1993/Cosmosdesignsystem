import * as React from "react";
import { cn } from "./utils";

type PageHeaderProps = Omit<React.ComponentProps<"header">, "title"> & {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Usually a Breadcrumb, rendered above the title. */
  breadcrumb?: React.ReactNode;
  /** Right-aligned actions such as Buttons. */
  actions?: React.ReactNode;
};

/** PageHeader: title row for a page with optional breadcrumb, description and actions. Renders the page's h1. */
const PageHeader = React.forwardRef<HTMLElement, PageHeaderProps>(
  ({ className, title, description, breadcrumb, actions, ...props }, ref) => (
    <header ref={ref} data-slot="page-header" className={cn("flex flex-col gap-3 pb-6", className)} {...props}>
      {breadcrumb}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="max-w-2xl text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </header>
  ),
);
PageHeader.displayName = "PageHeader";

export { PageHeader };
