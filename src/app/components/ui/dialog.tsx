"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { XIcon } from "lucide-react";

import { cn } from "./utils";

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTriggerBase({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

const DialogTrigger = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Trigger>, Omit<React.ComponentProps<typeof DialogPrimitive.Trigger>, "ref">>(
  (props, ref) => DialogTriggerBase({ ...props, ref } as any),
);
DialogTrigger.displayName = "DialogTrigger";

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogCloseBase({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

const DialogClose = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Close>, Omit<React.ComponentProps<typeof DialogPrimitive.Close>, "ref">>(
  (props, ref) => DialogCloseBase({ ...props, ref } as any),
);
DialogClose.displayName = "DialogClose";

function DialogOverlayBase({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className,
      )}
      {...props}
    />
  );
}

const DialogOverlay = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Overlay>, Omit<React.ComponentProps<typeof DialogPrimitive.Overlay>, "ref">>(
  (props, ref) => DialogOverlayBase({ ...props, ref } as any),
);
DialogOverlay.displayName = "DialogOverlay";

function DialogContentBase({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content>) {
  return (
    <DialogPortal data-slot="dialog-portal">
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg",
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close className="ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4">
          <XIcon />
          <span className="sr-only">Close</span>
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPortal>
  );
}

const DialogContent = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Content>, Omit<React.ComponentProps<typeof DialogPrimitive.Content>, "ref">>(
  (props, ref) => DialogContentBase({ ...props, ref } as any),
);
DialogContent.displayName = "DialogContent";

function DialogHeaderBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...props}
    />
  );
}

const DialogHeader = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => DialogHeaderBase({ ...props, ref } as any),
);
DialogHeader.displayName = "DialogHeader";

function DialogFooterBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className,
      )}
      {...props}
    />
  );
}

const DialogFooter = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => DialogFooterBase({ ...props, ref } as any),
);
DialogFooter.displayName = "DialogFooter";

function DialogTitleBase({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-lg leading-none font-semibold", className)}
      {...props}
    />
  );
}

const DialogTitle = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Title>, Omit<React.ComponentProps<typeof DialogPrimitive.Title>, "ref">>(
  (props, ref) => DialogTitleBase({ ...props, ref } as any),
);
DialogTitle.displayName = "DialogTitle";

function DialogDescriptionBase({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

const DialogDescription = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Description>, Omit<React.ComponentProps<typeof DialogPrimitive.Description>, "ref">>(
  (props, ref) => DialogDescriptionBase({ ...props, ref } as any),
);
DialogDescription.displayName = "DialogDescription";

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
