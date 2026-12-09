import * as React from "react";
import { Button, type buttonVariants } from "./button";
import type { VariantProps } from "class-variance-authority";
import { cn } from "./utils";

type IconButtonProps = Omit<React.ComponentProps<typeof Button>, "size" | "aria-label" | "children"> &
  Pick<VariantProps<typeof buttonVariants>, "variant"> & {
    /** Required accessible name. Icon-only buttons must always be labelled. */
    label: string;
    /** The icon element, e.g. <Trash2 />. */
    icon: React.ReactNode;
    size?: "sm" | "md" | "lg";
  };

const sizes = { sm: "size-8", md: "size-9", lg: "size-11" } as const;

/** IconButton: an icon-only Button whose accessible `label` is required by the type system. */
const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, icon, size = "md", variant = "ghost", className, ...props }, ref) => (
    <Button
      ref={ref}
      variant={variant}
      aria-label={label}
      title={label}
      data-slot="icon-button"
      className={cn("p-0", sizes[size], className)}
      {...props}
    >
      {icon}
    </Button>
  ),
);
IconButton.displayName = "IconButton";

export { IconButton };
