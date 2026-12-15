import * as React from "react";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const cardVariants = cva("text-card-foreground flex flex-col gap-6 rounded-xl", {
  variants: {
    variant: {
      default: "bg-card border",
      outline: "bg-transparent border-2",
      elevated: "bg-card border border-transparent shadow-lg",
      filled: "bg-muted border border-transparent",
      ghost: "bg-transparent border border-transparent",
      glass: "bg-card/60 border border-white/20 backdrop-blur-md shadow-sm dark:border-white/10",
      gradient: "bg-gradient-to-br from-primary/10 via-card to-card border border-primary/20",
      interactive: "bg-card border transition-shadow hover:shadow-md focus-within:ring-2 focus-within:ring-ring/50",
    },
    radius: { sm: "rounded-md", md: "rounded-xl", lg: "rounded-2xl", xl: "rounded-3xl" },
  },
  defaultVariants: { variant: "default", radius: "md" },
});

function CardBase({
  className,
  variant,
  radius,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof cardVariants>) {
  return (
    <div
      data-slot="card"
      className={cn(cardVariants({ variant, radius }), className)}
      {...props}
    />
  );
}

const Card = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref"> & VariantProps<typeof cardVariants>>(
  (props, ref) => CardBase({ ...props, ref } as any),
);
Card.displayName = "Card";

function CardHeaderBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6 pt-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className,
      )}
      {...props}
    />
  );
}

const CardHeader = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => CardHeaderBase({ ...props, ref } as any),
);
CardHeader.displayName = "CardHeader";

function CardTitleBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <h3
      data-slot="card-title"
      className={cn("leading-none", className)}
      {...props}
    />
  );
}

const CardTitle = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => CardTitleBase({ ...props, ref } as any),
);
CardTitle.displayName = "CardTitle";

function CardDescriptionBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <p
      data-slot="card-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  );
}

const CardDescription = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => CardDescriptionBase({ ...props, ref } as any),
);
CardDescription.displayName = "CardDescription";

function CardActionBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className,
      )}
      {...props}
    />
  );
}

const CardAction = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => CardActionBase({ ...props, ref } as any),
);
CardAction.displayName = "CardAction";

function CardContentBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6 [&:last-child]:pb-6", className)}
      {...props}
    />
  );
}

const CardContent = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => CardContentBase({ ...props, ref } as any),
);
CardContent.displayName = "CardContent";

function CardFooterBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6 pb-6 [.border-t]:pt-6", className)}
      {...props}
    />
  );
}

const CardFooter = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => CardFooterBase({ ...props, ref } as any),
);
CardFooter.displayName = "CardFooter";

export { cardVariants,
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
};
