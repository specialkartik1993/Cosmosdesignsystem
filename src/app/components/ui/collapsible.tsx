import * as React from "react";
"use client";

import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";

function CollapsibleBase({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return <CollapsiblePrimitive.Root data-slot="collapsible" {...props} />;
}

const Collapsible = React.forwardRef<React.ElementRef<typeof CollapsiblePrimitive.Root>, Omit<React.ComponentProps<typeof CollapsiblePrimitive.Root>, "ref">>(
  (props, ref) => CollapsibleBase({ ...props, ref } as any),
);
Collapsible.displayName = "Collapsible";

function CollapsibleTriggerBase({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      data-slot="collapsible-trigger"
      {...props}
    />
  );
}

const CollapsibleTrigger = React.forwardRef<React.ElementRef<typeof CollapsiblePrimitive.CollapsibleTrigger>, Omit<React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>, "ref">>(
  (props, ref) => CollapsibleTriggerBase({ ...props, ref } as any),
);
CollapsibleTrigger.displayName = "CollapsibleTrigger";

function CollapsibleContentBase({
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      {...props}
    />
  );
}

const CollapsibleContent = React.forwardRef<React.ElementRef<typeof CollapsiblePrimitive.CollapsibleContent>, Omit<React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>, "ref">>(
  (props, ref) => CollapsibleContentBase({ ...props, ref } as any),
);
CollapsibleContent.displayName = "CollapsibleContent";

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
