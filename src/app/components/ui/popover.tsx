"use client";

import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { cn } from "./utils";

function Popover({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />;
}

function PopoverTriggerBase({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />;
}

const PopoverTrigger = React.forwardRef<React.ElementRef<typeof PopoverPrimitive.Trigger>, Omit<React.ComponentProps<typeof PopoverPrimitive.Trigger>, "ref">>(
  (props, ref) => PopoverTriggerBase({ ...props, ref } as any),
);
PopoverTrigger.displayName = "PopoverTrigger";

function PopoverContentBase({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border p-4 shadow-md outline-hidden",
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
}

const PopoverContent = React.forwardRef<React.ElementRef<typeof PopoverPrimitive.Content>, Omit<React.ComponentProps<typeof PopoverPrimitive.Content>, "ref">>(
  (props, ref) => PopoverContentBase({ ...props, ref } as any),
);
PopoverContent.displayName = "PopoverContent";

function PopoverAnchorBase({
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
}

const PopoverAnchor = React.forwardRef<React.ElementRef<typeof PopoverPrimitive.Anchor>, Omit<React.ComponentProps<typeof PopoverPrimitive.Anchor>, "ref">>(
  (props, ref) => PopoverAnchorBase({ ...props, ref } as any),
);
PopoverAnchor.displayName = "PopoverAnchor";

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor };
