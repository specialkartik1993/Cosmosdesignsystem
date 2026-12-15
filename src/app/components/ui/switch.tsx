"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";

import { cn } from "./utils";

const switchSizes = {
  sm: { root: "h-4 w-7", thumb: "size-3" },
  md: { root: "h-[1.15rem] w-8", thumb: "size-4" },
  lg: { root: "h-6 w-11", thumb: "size-5" },
  xl: { root: "h-7 w-14", thumb: "size-6" },
} as const;

function SwitchBase({
  className,
  size = "md",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  /** Track size. */
  size?: keyof typeof switchSizes;
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "peer data-[state=checked]:bg-primary data-[state=unchecked]:bg-switch-background focus-visible:border-ring focus-visible:ring-ring/50 dark:data-[state=unchecked]:bg-input/80 inline-flex shrink-0 items-center rounded-full border border-transparent transition-all outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
        switchSizes[size].root,
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className={cn(
          switchSizes[size].thumb,
          "bg-card dark:data-[state=unchecked]:bg-card-foreground dark:data-[state=checked]:bg-primary-foreground pointer-events-none block rounded-full ring-0 transition-transform data-[state=checked]:translate-x-[calc(100%-2px)] data-[state=unchecked]:translate-x-0",
        )}
      />
    </SwitchPrimitive.Root>
  );
}

const Switch = React.forwardRef<React.ElementRef<typeof SwitchPrimitive.Root>, Omit<React.ComponentProps<typeof SwitchPrimitive.Root>, "ref"> & { size?: keyof typeof switchSizes }>(
  (props, ref) => SwitchBase({ ...props, ref } as any),
);
Switch.displayName = "Switch";

export { Switch };
