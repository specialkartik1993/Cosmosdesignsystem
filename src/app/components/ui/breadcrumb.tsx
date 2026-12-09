import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { ChevronRight, MoreHorizontal } from "lucide-react";

import { cn } from "./utils";

function BreadcrumbBase({ ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" {...props} />;
}

const Breadcrumb = React.forwardRef<React.ElementRef<"nav">, Omit<React.ComponentProps<"nav">, "ref">>(
  (props, ref) => BreadcrumbBase({ ...props, ref } as any),
);
Breadcrumb.displayName = "Breadcrumb";

function BreadcrumbListBase({ className, ...props }: React.ComponentProps<"ol">) {
  return (
    <ol
      data-slot="breadcrumb-list"
      className={cn(
        "text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm break-words sm:gap-2.5",
        className,
      )}
      {...props}
    />
  );
}

const BreadcrumbList = React.forwardRef<React.ElementRef<"ol">, Omit<React.ComponentProps<"ol">, "ref">>(
  (props, ref) => BreadcrumbListBase({ ...props, ref } as any),
);
BreadcrumbList.displayName = "BreadcrumbList";

function BreadcrumbItemBase({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cn("inline-flex items-center gap-1.5", className)}
      {...props}
    />
  );
}

const BreadcrumbItem = React.forwardRef<React.ElementRef<"li">, Omit<React.ComponentProps<"li">, "ref">>(
  (props, ref) => BreadcrumbItemBase({ ...props, ref } as any),
);
BreadcrumbItem.displayName = "BreadcrumbItem";

function BreadcrumbLinkBase({
  asChild,
  className,
  ...props
}: React.ComponentProps<"a"> & {
  asChild?: boolean;
}) {
  const Comp = asChild ? Slot : "a";

  return (
    <Comp
      data-slot="breadcrumb-link"
      className={cn("hover:text-foreground transition-colors", className)}
      {...props}
    />
  );
}

const BreadcrumbLink = React.forwardRef<React.ElementRef<"a">, Omit<React.ComponentProps<"a"> & {
  asChild?: boolean;
}, "ref">>(
  (props, ref) => BreadcrumbLinkBase({ ...props, ref } as any),
);
BreadcrumbLink.displayName = "BreadcrumbLink";

function BreadcrumbPageBase({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn("text-foreground font-normal", className)}
      {...props}
    />
  );
}

const BreadcrumbPage = React.forwardRef<React.ElementRef<"span">, Omit<React.ComponentProps<"span">, "ref">>(
  (props, ref) => BreadcrumbPageBase({ ...props, ref } as any),
);
BreadcrumbPage.displayName = "BreadcrumbPage";

function BreadcrumbSeparatorBase({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:size-3.5", className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  );
}

const BreadcrumbSeparator = React.forwardRef<React.ElementRef<"li">, Omit<React.ComponentProps<"li">, "ref">>(
  (props, ref) => BreadcrumbSeparatorBase({ ...props, ref } as any),
);
BreadcrumbSeparator.displayName = "BreadcrumbSeparator";

function BreadcrumbEllipsisBase({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">More</span>
    </span>
  );
}

const BreadcrumbEllipsis = React.forwardRef<React.ElementRef<"span">, Omit<React.ComponentProps<"span">, "ref">>(
  (props, ref) => BreadcrumbEllipsisBase({ ...props, ref } as any),
);
BreadcrumbEllipsis.displayName = "BreadcrumbEllipsis";

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};
