import * as React from "react";
"use client";

import * as AspectRatioPrimitive from "@radix-ui/react-aspect-ratio";

function AspectRatioBase({
  ...props
}: React.ComponentProps<typeof AspectRatioPrimitive.Root>) {
  return <AspectRatioPrimitive.Root data-slot="aspect-ratio" {...props} />;
}

const AspectRatio = React.forwardRef<React.ElementRef<typeof AspectRatioPrimitive.Root>, Omit<React.ComponentProps<typeof AspectRatioPrimitive.Root>, "ref">>(
  (props, ref) => AspectRatioBase({ ...props, ref } as any),
);
AspectRatio.displayName = "AspectRatio";

export { AspectRatio };
