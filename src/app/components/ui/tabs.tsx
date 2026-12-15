"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";

import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "./utils";

const tabsListVariants = cva("group/tabs-list text-muted-foreground inline-flex w-fit items-center justify-center", {
  variants: {
    variant: {
      default: "bg-muted h-9 rounded-xl p-[3px]",
      line: "h-10 gap-1 rounded-none border-b bg-transparent p-0",
      pills: "h-auto gap-1 bg-transparent p-0",
      outline: "h-9 gap-1 rounded-lg border bg-transparent p-[3px]",
      solid: "bg-primary/10 h-9 rounded-xl p-[3px]",
    },
    size: { sm: "text-xs", md: "", lg: "text-base" },
  },
  defaultVariants: { variant: "default", size: "md" },
});

function TabsBase({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      className={cn("flex flex-col gap-2", className)}
      {...props}
    />
  );
}

const Tabs = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Root>, Omit<React.ComponentProps<typeof TabsPrimitive.Root>, "ref">>(
  (props, ref) => TabsBase({ ...props, ref } as any),
);
Tabs.displayName = "Tabs";

function TabsListBase({
  className,
  variant,
  size,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant ?? "default"}
      className={cn(tabsListVariants({ variant, size }), className)}
      {...props}
    />
  );
}

const TabsList = React.forwardRef<React.ElementRef<typeof TabsPrimitive.List>, Omit<React.ComponentProps<typeof TabsPrimitive.List>, "ref"> & VariantProps<typeof tabsListVariants>>(
  (props, ref) => TabsListBase({ ...props, ref } as any),
);
TabsList.displayName = "TabsList";

function TabsTriggerBase({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "data-[state=active]:bg-card dark:data-[state=active]:text-foreground focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:outline-ring dark:data-[state=active]:border-input dark:data-[state=active]:bg-input/30 text-foreground dark:text-muted-foreground inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-xl border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap transition-[color,box-shadow] focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 group-data-[variant=line]/tabs-list:h-full group-data-[variant=line]/tabs-list:flex-none group-data-[variant=line]/tabs-list:rounded-none group-data-[variant=line]/tabs-list:border-0 group-data-[variant=line]/tabs-list:border-b-2 group-data-[variant=line]/tabs-list:px-3 group-data-[variant=line]/tabs-list:data-[state=active]:border-primary group-data-[variant=line]/tabs-list:data-[state=active]:bg-transparent group-data-[variant=line]/tabs-list:data-[state=active]:text-primary group-data-[variant=pills]/tabs-list:flex-none group-data-[variant=pills]/tabs-list:rounded-full group-data-[variant=pills]/tabs-list:px-4 group-data-[variant=pills]/tabs-list:py-1.5 group-data-[variant=pills]/tabs-list:data-[state=active]:bg-primary group-data-[variant=pills]/tabs-list:data-[state=active]:text-primary-foreground group-data-[variant=outline]/tabs-list:rounded-md group-data-[variant=outline]/tabs-list:data-[state=active]:bg-accent group-data-[variant=solid]/tabs-list:data-[state=active]:bg-primary group-data-[variant=solid]/tabs-list:data-[state=active]:text-primary-foreground",
        className,
      )}
      {...props}
    />
  );
}

const TabsTrigger = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Trigger>, Omit<React.ComponentProps<typeof TabsPrimitive.Trigger>, "ref">>(
  (props, ref) => TabsTriggerBase({ ...props, ref } as any),
);
TabsTrigger.displayName = "TabsTrigger";

function TabsContentBase({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  );
}

const TabsContent = React.forwardRef<React.ElementRef<typeof TabsPrimitive.Content>, Omit<React.ComponentProps<typeof TabsPrimitive.Content>, "ref">>(
  (props, ref) => TabsContentBase({ ...props, ref } as any),
);
TabsContent.displayName = "TabsContent";

export { tabsListVariants, Tabs, TabsList, TabsTrigger, TabsContent };
