import * as React from "react";
import { cn } from "./utils";

type PageHeaderProps = Omit<React.ComponentProps<"header">, "title"> & {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Usually a Breadcrumb, rendered above the title. */
  breadcrumb?: React.ReactNode;
  /** Right-aligned actions such as Buttons. */
  actions?: React.ReactNode;
  /** Title scale. */
  size?: "sm" | "md" | "lg" | "xl";
  /** Centres the title block (hero-style pages). */
  align?: "start" | "center";
  /** Draws a bottom border under the header. */
  divider?: boolean;
};

const titleSize = { sm: "text-xl", md: "text-3xl", lg: "text-4xl", xl: "text-5xl" } as const;

/** PageHeader: title row for a page with optional breadcrumb, description and actions. Renders the page's h1. */
const PageHeader = React.forwardRef<HTMLElement, PageHeaderProps>(
  ({ className, title, description, breadcrumb, actions, size = "md", align = "start", divider = false, ...props }, ref) => (
    <header ref={ref} data-slot="page-header" className={cn("flex flex-col gap-3 pb-6", divider && "border-b mb-6", align === "center" && "items-center text-center", className)} {...props}>
      {breadcrumb}
      <div className={cn("flex flex-wrap items-start justify-between gap-4", align === "center" && "justify-center")}>
        <div className="min-w-0 space-y-1">
          <h1 className={cn(titleSize[size], "font-semibold tracking-tight")}>{title}</h1>
          {description && <p className={cn("max-w-2xl text-muted-foreground", align === "center" && "mx-auto")}>{description}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
    </header>
  ),
);
PageHeader.displayName = "PageHeader";

export { PageHeader };
