"use client";

import * as React from "react";
import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { ChevronDownIcon } from "lucide-react";

import { cn } from "./utils";

function AccordionBase({
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root>) {
  return <AccordionPrimitive.Root data-slot="accordion" {...props} />;
}

const Accordion = React.forwardRef<React.ElementRef<typeof AccordionPrimitive.Root>, React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Root>>(
  (props, ref) => AccordionBase({ ...props, ref } as any),
);
Accordion.displayName = "Accordion";

function AccordionItemBase({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("border-b last:border-b-0", className)}
      {...props}
    />
  );
}

const AccordionItem = React.forwardRef<React.ElementRef<typeof AccordionPrimitive.Item>, Omit<React.ComponentProps<typeof AccordionPrimitive.Item>, "ref">>(
  (props, ref) => AccordionItemBase({ ...props, ref } as any),
);
AccordionItem.displayName = "AccordionItem";

type AccordionTriggerExtra = {
  /** Heading level of the wrapper element (default 3). Pick the level that follows the section heading above the accordion. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
};

function AccordionTriggerBase({
  className,
  children,
  headingLevel = 3,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger> & AccordionTriggerExtra) {
  const Heading = `h${headingLevel}` as "h3";
  return (
    <AccordionPrimitive.Header asChild>
      <Heading className="flex">
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "focus-visible:border-ring focus-visible:ring-ring/50 flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180",
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDownIcon className="text-muted-foreground pointer-events-none size-4 shrink-0 translate-y-0.5 transition-transform duration-200" />
      </AccordionPrimitive.Trigger>
      </Heading>
    </AccordionPrimitive.Header>
  );
}

const AccordionTrigger = React.forwardRef<React.ElementRef<typeof AccordionPrimitive.Trigger>, Omit<React.ComponentProps<typeof AccordionPrimitive.Trigger>, "ref"> & AccordionTriggerExtra>(
  (props, ref) => AccordionTriggerBase({ ...props, ref } as any),
);
AccordionTrigger.displayName = "AccordionTrigger";

function AccordionContentBase({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      data-slot="accordion-content"
      className="data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden text-sm"
      {...props}
    >
      <div className={cn("pt-0 pb-4", className)}>{children}</div>
    </AccordionPrimitive.Content>
  );
}

const AccordionContent = React.forwardRef<React.ElementRef<typeof AccordionPrimitive.Content>, Omit<React.ComponentProps<typeof AccordionPrimitive.Content>, "ref">>(
  (props, ref) => AccordionContentBase({ ...props, ref } as any),
);
AccordionContent.displayName = "AccordionContent";

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
