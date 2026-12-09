"use client";

import * as React from "react";
import { Drawer as DrawerPrimitive } from "vaul";

import { cn } from "./utils";

function DrawerBase({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />;
}

const Drawer = React.forwardRef<React.ElementRef<typeof DrawerPrimitive.Root>, Omit<React.ComponentProps<typeof DrawerPrimitive.Root>, "ref">>(
  (props, ref) => DrawerBase({ ...props, ref } as any),
);
Drawer.displayName = "Drawer";

function DrawerTriggerBase({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

const DrawerTrigger = React.forwardRef<React.ElementRef<typeof DrawerPrimitive.Trigger>, Omit<React.ComponentProps<typeof DrawerPrimitive.Trigger>, "ref">>(
  (props, ref) => DrawerTriggerBase({ ...props, ref } as any),
);
DrawerTrigger.displayName = "DrawerTrigger";

function DrawerPortalBase({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />;
}

const DrawerPortal = React.forwardRef<React.ElementRef<typeof DrawerPrimitive.Portal>, Omit<React.ComponentProps<typeof DrawerPrimitive.Portal>, "ref">>(
  (props, ref) => DrawerPortalBase({ ...props, ref } as any),
);
DrawerPortal.displayName = "DrawerPortal";

function DrawerCloseBase({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

const DrawerClose = React.forwardRef<React.ElementRef<typeof DrawerPrimitive.Close>, Omit<React.ComponentProps<typeof DrawerPrimitive.Close>, "ref">>(
  (props, ref) => DrawerCloseBase({ ...props, ref } as any),
);
DrawerClose.displayName = "DrawerClose";

const DrawerOverlay = React.forwardRef<
  React.ComponentRef<typeof DrawerPrimitive.Overlay>,
  React.ComponentProps<typeof DrawerPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Overlay
    ref={ref}
    data-slot="drawer-overlay"
    className={cn(
      "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
      className,
    )}
    {...props}
  />
));
DrawerOverlay.displayName = "DrawerOverlay";

function DrawerContentBase({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className={cn(
          "group/drawer-content bg-background fixed z-50 flex h-auto flex-col",
          "data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-lg data-[vaul-drawer-direction=top]:border-b",
          "data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-lg data-[vaul-drawer-direction=bottom]:border-t",
          "data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=right]:sm:max-w-sm",
          "data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=left]:sm:max-w-sm",
          className,
        )}
        {...props}
      >
        <div className="bg-muted mx-auto mt-4 hidden h-2 w-[100px] shrink-0 rounded-full group-data-[vaul-drawer-direction=bottom]/drawer-content:block" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  );
}

const DrawerContent = React.forwardRef<React.ElementRef<typeof DrawerPrimitive.Content>, Omit<React.ComponentProps<typeof DrawerPrimitive.Content>, "ref">>(
  (props, ref) => DrawerContentBase({ ...props, ref } as any),
);
DrawerContent.displayName = "DrawerContent";

function DrawerHeaderBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn("flex flex-col gap-1.5 p-4", className)}
      {...props}
    />
  );
}

const DrawerHeader = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => DrawerHeaderBase({ ...props, ref } as any),
);
DrawerHeader.displayName = "DrawerHeader";

function DrawerFooterBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  );
}

const DrawerFooter = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => DrawerFooterBase({ ...props, ref } as any),
);
DrawerFooter.displayName = "DrawerFooter";

function DrawerTitleBase({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("text-foreground font-semibold", className)}
      {...props}
    />
  );
}

const DrawerTitle = React.forwardRef<React.ElementRef<typeof DrawerPrimitive.Title>, Omit<React.ComponentProps<typeof DrawerPrimitive.Title>, "ref">>(
  (props, ref) => DrawerTitleBase({ ...props, ref } as any),
);
DrawerTitle.displayName = "DrawerTitle";

function DrawerDescriptionBase({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

const DrawerDescription = React.forwardRef<React.ElementRef<typeof DrawerPrimitive.Description>, Omit<React.ComponentProps<typeof DrawerPrimitive.Description>, "ref">>(
  (props, ref) => DrawerDescriptionBase({ ...props, ref } as any),
);
DrawerDescription.displayName = "DrawerDescription";

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
};