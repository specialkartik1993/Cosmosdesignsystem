import * as React from "react";
import { cn } from "./utils";

function SkeletonBase({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn("bg-accent animate-pulse rounded-md", className)}
      {...props}
    />
  );
}

const Skeleton = React.forwardRef<React.ElementRef<"div">, Omit<React.ComponentProps<"div">, "ref">>(
  (props, ref) => SkeletonBase({ ...props, ref } as any),
);
Skeleton.displayName = "Skeleton";

export { Skeleton };
