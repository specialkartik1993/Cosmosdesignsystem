"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { CheckIcon } from "lucide-react";

import { cn } from "./utils";

const checkboxSizes = {
  sm: { box: "size-3.5 rounded-[3px]", icon: "size-3" },
  md: { box: "size-4 rounded-[4px]", icon: "size-3.5" },
  lg: { box: "size-5 rounded-[5px]", icon: "size-4" },
  xl: { box: "size-6 rounded-md", icon: "size-5" },
} as const;

function CheckboxBase({
  className,
  size = "md",
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & {
  /** Box size. */
  size?: keyof typeof checkboxSizes;
}) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer border bg-input-background dark:bg-input/30 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground dark:data-[state=checked]:bg-primary data-[state=checked]:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive shrink-0 border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50",
        checkboxSizes[size].box,
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex items-center justify-center text-current transition-none"
      >
        <CheckIcon className={checkboxSizes[size].icon} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

const Checkbox = React.forwardRef<React.ElementRef<typeof CheckboxPrimitive.Root>, Omit<React.ComponentProps<typeof CheckboxPrimitive.Root>, "ref"> & { size?: keyof typeof checkboxSizes }>(
  (props, ref) => CheckboxBase({ ...props, ref } as any),
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
