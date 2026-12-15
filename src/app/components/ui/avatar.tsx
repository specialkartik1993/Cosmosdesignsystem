"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const avatarVariants = cva("relative flex shrink-0 overflow-hidden", {
  variants: {
    size: {
      xs: "size-6 text-[10px]",
      sm: "size-8 text-xs",
      md: "size-10",
      lg: "size-12 text-lg",
      xl: "size-16 text-xl",
      "2xl": "size-24 text-3xl",
    },
    shape: { circle: "rounded-full", rounded: "rounded-xl", square: "rounded-none" },
    ring: { none: "", primary: "ring-2 ring-primary ring-offset-2 ring-offset-background", border: "ring-2 ring-background" },
  },
  defaultVariants: { size: "md", shape: "circle", ring: "none" },
});

function AvatarBase({
  className,
  size,
  shape,
  ring,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & VariantProps<typeof avatarVariants>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(avatarVariants({ size, shape, ring }), className)}
      {...props}
    />
  );
}

const Avatar = React.forwardRef<React.ElementRef<typeof AvatarPrimitive.Root>, Omit<React.ComponentProps<typeof AvatarPrimitive.Root>, "ref"> & VariantProps<typeof avatarVariants>>(
  (props, ref) => AvatarBase({ ...props, ref } as any),
);
Avatar.displayName = "Avatar";

function AvatarImageBase({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image
      data-slot="avatar-image"
      className={cn("aspect-square size-full", className)}
      {...props}
    />
  );
}

const AvatarImage = React.forwardRef<React.ElementRef<typeof AvatarPrimitive.Image>, Omit<React.ComponentProps<typeof AvatarPrimitive.Image>, "ref">>(
  (props, ref) => AvatarImageBase({ ...props, ref } as any),
);
AvatarImage.displayName = "AvatarImage";

function AvatarFallbackBase({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback>) {
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn(
        "bg-muted flex size-full items-center justify-center rounded-full",
        className,
      )}
      {...props}
    />
  );
}

const AvatarFallback = React.forwardRef<React.ElementRef<typeof AvatarPrimitive.Fallback>, Omit<React.ComponentProps<typeof AvatarPrimitive.Fallback>, "ref">>(
  (props, ref) => AvatarFallbackBase({ ...props, ref } as any),
);
AvatarFallback.displayName = "AvatarFallback";

export { Avatar, AvatarImage, AvatarFallback, avatarVariants };
