import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const inputVariants = cva(
  "file:text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground flex w-full min-w-0 transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
  {
    variants: {
      variant: {
        default: "border border-input bg-input-background dark:bg-input/30",
        filled: "border border-transparent bg-muted hover:bg-muted/70 focus-visible:bg-background",
        ghost: "border border-transparent bg-transparent hover:bg-accent/50 focus-visible:bg-background",
        underline: "rounded-none border-0 border-b border-input bg-transparent px-0 focus-visible:ring-0 focus-visible:border-b-2",
      },
      size: {
        sm: "h-8 px-2.5 py-1 text-sm",
        md: "h-9 px-3 py-1 text-base md:text-sm",
        lg: "h-11 px-4 py-2 text-base",
        xl: "h-14 px-5 py-3 text-lg",
      },
      shape: { default: "", pill: "rounded-full px-5" },
    },
    compoundVariants: [
      { variant: ["default", "filled", "ghost"], shape: "default", className: "rounded-md" },
    ],
    defaultVariants: { variant: "default", size: "md", shape: "default" },
  },
);

function InputBase({
  className,
  type,
  variant,
  size,
  shape,
  ...props
}: Omit<React.ComponentProps<"input">, "size"> & VariantProps<typeof inputVariants>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(inputVariants({ variant, size, shape }), className)}
      {...props}
    />
  );
}

const Input = React.forwardRef<React.ElementRef<"input">, Omit<React.ComponentProps<"input">, "ref" | "size"> & VariantProps<typeof inputVariants>>(
  (props, ref) => InputBase({ ...props, ref } as any),
);
Input.displayName = "Input";

export { Input, inputVariants };
