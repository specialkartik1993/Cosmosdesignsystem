"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";

import { cn } from "./utils";

function AvatarBase({
  className,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn(
        "relative flex size-10 shrink-0 overflow-hidden rounded-full",
        className,
      )}
      {...props}
    />
  );
}

const Avatar = React.forwardRef<React.ElementRef<typeof AvatarPrimitive.Root>, Omit<React.ComponentProps<typeof AvatarPrimitive.Root>, "ref">>(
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

export { Avatar, AvatarImage, AvatarFallback };
