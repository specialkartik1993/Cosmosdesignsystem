"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";

import { cn } from "./utils";

function LabelBase({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root>) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

const Label = React.forwardRef<React.ElementRef<typeof LabelPrimitive.Root>, Omit<React.ComponentProps<typeof LabelPrimitive.Root>, "ref">>(
  (props, ref) => LabelBase({ ...props, ref } as any),
);
Label.displayName = "Label";

export { Label };
