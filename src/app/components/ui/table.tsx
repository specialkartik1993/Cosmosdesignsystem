"use client";

import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const tableVariants = cva("w-full caption-bottom text-sm", {
  variants: {
    variant: {
      default: "",
      striped: "[&_tbody_tr:nth-child(even)]:bg-muted/40",
      bordered: "border [&_th]:border [&_td]:border",
      grid: "[&_th]:border-r [&_td]:border-r [&_th:last-child]:border-r-0 [&_td:last-child]:border-r-0",
      ghost: "[&_tr]:border-0",
    },
    density: {
      compact: "[&_th]:h-8 [&_td]:p-1 text-xs",
      comfortable: "",
      spacious: "[&_th]:h-12 [&_td]:p-4",
    },
    stickyHeader: { true: "[&_thead]:sticky [&_thead]:top-0 [&_thead]:z-10 [&_thead]:bg-background", false: "" },
  },
  defaultVariants: { variant: "default", density: "comfortable", stickyHeader: false },
});

function TableBase({
  className,
  variant,
  density,
  stickyHeader,
  ...props
}: React.ComponentProps<"table"> & VariantProps<typeof tableVariants>) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn(tableVariants({ variant, density, stickyHeader }), className)}
        {...props}
      />
    </div>
  );
}

const Table = React.forwardRef<React.ElementRef<"table">, Omit<React.ComponentProps<"table">, "ref"> & VariantProps<typeof tableVariants>>(
  (props, ref) => TableBase({ ...props, ref } as any),
);
Table.displayName = "Table";

function TableHeaderBase({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b", className)}
      {...props}
    />
  );
}

const TableHeader = React.forwardRef<React.ElementRef<"thead">, Omit<React.ComponentProps<"thead">, "ref">>(
  (props, ref) => TableHeaderBase({ ...props, ref } as any),
);
TableHeader.displayName = "TableHeader";

function TableBodyBase({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

const TableBody = React.forwardRef<React.ElementRef<"tbody">, Omit<React.ComponentProps<"tbody">, "ref">>(
  (props, ref) => TableBodyBase({ ...props, ref } as any),
);
TableBody.displayName = "TableBody";

function TableFooterBase({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "bg-muted/50 border-t font-medium [&>tr]:last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

const TableFooter = React.forwardRef<React.ElementRef<"tfoot">, Omit<React.ComponentProps<"tfoot">, "ref">>(
  (props, ref) => TableFooterBase({ ...props, ref } as any),
);
TableFooter.displayName = "TableFooter";

function TableRowBase({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors",
        className,
      )}
      {...props}
    />
  );
}

const TableRow = React.forwardRef<React.ElementRef<"tr">, Omit<React.ComponentProps<"tr">, "ref">>(
  (props, ref) => TableRowBase({ ...props, ref } as any),
);
TableRow.displayName = "TableRow";

function TableHeadBase({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className,
      )}
      {...props}
    />
  );
}

const TableHead = React.forwardRef<React.ElementRef<"th">, Omit<React.ComponentProps<"th">, "ref">>(
  (props, ref) => TableHeadBase({ ...props, ref } as any),
);
TableHead.displayName = "TableHead";

function TableCellBase({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "p-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]",
        className,
      )}
      {...props}
    />
  );
}

const TableCell = React.forwardRef<React.ElementRef<"td">, Omit<React.ComponentProps<"td">, "ref">>(
  (props, ref) => TableCellBase({ ...props, ref } as any),
);
TableCell.displayName = "TableCell";

function TableCaptionBase({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("text-muted-foreground mt-4 text-sm", className)}
      {...props}
    />
  );
}

const TableCaption = React.forwardRef<React.ElementRef<"caption">, Omit<React.ComponentProps<"caption">, "ref">>(
  (props, ref) => TableCaptionBase({ ...props, ref } as any),
);
TableCaption.displayName = "TableCaption";

export { tableVariants,
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
};
