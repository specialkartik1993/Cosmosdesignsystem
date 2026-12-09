"use client";

import * as React from "react";
import * as SeparatorPrimitive from "@radix-ui/react-separator";

import { cn } from "./utils";

function SeparatorBase({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator-root"
      decorative={decorative}
      orientation={orientation}
      className={cn(
        "bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
        className,
      )}
      {...props}
    />
  );
}

const Separator = React.forwardRef<React.ElementRef<typeof SeparatorPrimitive.Root>, Omit<React.ComponentProps<typeof SeparatorPrimitive.Root>, "ref">>(
  (props, ref) => SeparatorBase({ ...props, ref } as any),
);
Separator.displayName = "Separator";

export { Separator };
