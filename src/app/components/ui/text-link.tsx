import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { ExternalLink } from "lucide-react";
import { cn } from "./utils";

const textLinkVariants = cva(
  "inline-flex items-center gap-1 rounded-sm font-medium underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 transition-colors",
  {
    variants: {
      variant: {
        default: "text-primary hover:underline",
        muted: "text-muted-foreground hover:text-foreground hover:underline",
        underline: "text-foreground underline hover:text-primary",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

type TextLinkProps = React.ComponentProps<"a"> &
  VariantProps<typeof textLinkVariants> & {
    asChild?: boolean;
    /** Opens in a new tab, adds rel="noopener noreferrer" and an external icon. */
    external?: boolean;
  };

/** TextLink: inline anchor. Use `asChild` to wrap a router link. */
const TextLink = React.forwardRef<HTMLAnchorElement, TextLinkProps>(
  ({ className, variant, asChild = false, external = false, children, ...props }, ref) => {
    const Comp = asChild ? Slot : "a";
    const externalProps = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
    return (
      <Comp
        ref={ref}
        data-slot="text-link"
        className={cn(textLinkVariants({ variant }), className)}
        {...externalProps}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {children}
            {external && <ExternalLink className="size-3.5" aria-hidden="true" />}
          </>
        )}
      </Comp>
    );
  },
);
TextLink.displayName = "TextLink";

export { TextLink, textLinkVariants };
