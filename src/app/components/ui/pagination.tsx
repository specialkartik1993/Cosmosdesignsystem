import * as React from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  MoreHorizontalIcon,
} from "lucide-react";

import { cn } from "./utils";
import { Button, buttonVariants } from "./button";

function PaginationBase({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  );
}

const Pagination = React.forwardRef<React.ElementRef<"nav">, Omit<React.ComponentProps<"nav">, "ref">>(
  (props, ref) => PaginationBase({ ...props, ref } as any),
);
Pagination.displayName = "Pagination";

function PaginationContentBase({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex flex-row items-center gap-1", className)}
      {...props}
    />
  );
}

const PaginationContent = React.forwardRef<React.ElementRef<"ul">, Omit<React.ComponentProps<"ul">, "ref">>(
  (props, ref) => PaginationContentBase({ ...props, ref } as any),
);
PaginationContent.displayName = "PaginationContent";

function PaginationItemBase({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />;
}

const PaginationItem = React.forwardRef<React.ElementRef<"li">, Omit<React.ComponentProps<"li">, "ref">>(
  (props, ref) => PaginationItemBase({ ...props, ref } as any),
);
PaginationItem.displayName = "PaginationItem";

type PaginationLinkProps = {
  isActive?: boolean;
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">;

function PaginationLink({
  className,
  isActive,
  size = "icon",
  ...props
}: PaginationLinkProps) {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      data-slot="pagination-link"
      data-active={isActive}
      className={cn(
        buttonVariants({
          variant: isActive ? "outline" : "ghost",
          size,
        }),
        className,
      )}
      {...props}
    />
  );
}

function PaginationPreviousBase({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("gap-1 px-2.5 sm:pl-2.5", className)}
      {...props}
    >
      <ChevronLeftIcon />
      <span className="hidden sm:block">Previous</span>
    </PaginationLink>
  );
}

const PaginationPrevious = React.forwardRef<React.ElementRef<typeof PaginationLink>, Omit<React.ComponentProps<typeof PaginationLink>, "ref">>(
  (props, ref) => PaginationPreviousBase({ ...props, ref } as any),
);
PaginationPrevious.displayName = "PaginationPrevious";

function PaginationNextBase({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("gap-1 px-2.5 sm:pr-2.5", className)}
      {...props}
    >
      <span className="hidden sm:block">Next</span>
      <ChevronRightIcon />
    </PaginationLink>
  );
}

const PaginationNext = React.forwardRef<React.ElementRef<typeof PaginationLink>, Omit<React.ComponentProps<typeof PaginationLink>, "ref">>(
  (props, ref) => PaginationNextBase({ ...props, ref } as any),
);
PaginationNext.displayName = "PaginationNext";

function PaginationEllipsisBase({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn("flex size-9 items-center justify-center", className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  );
}

const PaginationEllipsis = React.forwardRef<React.ElementRef<"span">, Omit<React.ComponentProps<"span">, "ref">>(
  (props, ref) => PaginationEllipsisBase({ ...props, ref } as any),
);
PaginationEllipsis.displayName = "PaginationEllipsis";

export {
  Pagination,
  PaginationContent,
  PaginationLink,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
};
