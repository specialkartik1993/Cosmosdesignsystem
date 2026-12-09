import * as React from "react";
import { Star } from "lucide-react";
import { cn } from "./utils";

type RatingProps = Omit<React.ComponentProps<"div">, "onChange" | "defaultValue"> & {
  value?: number;
  defaultValue?: number;
  max?: number;
  readOnly?: boolean;
  onValueChange?: (value: number) => void;
  size?: "sm" | "md" | "lg";
};

const starSizes = { sm: "size-4", md: "size-5", lg: "size-7" } as const;

/** Rating: star rating input (radio group semantics) or read-only display. */
const Rating = React.forwardRef<HTMLDivElement, RatingProps>(
  ({ className, value, defaultValue = 0, max = 5, readOnly = false, onValueChange, size = "md", ...props }, ref) => {
    const [inner, setInner] = React.useState(defaultValue);
    const current = value ?? inner;
    const set = (v: number) => {
      if (readOnly) return;
      if (value === undefined) setInner(v);
      onValueChange?.(v);
    };
    return (
      <div
        ref={ref}
        role={readOnly ? "img" : "radiogroup"}
        aria-label={readOnly ? `Rated ${current} out of ${max}` : "Rating"}
        data-slot="rating"
        className={cn("inline-flex items-center gap-0.5", className)}
        {...props}
      >
        {Array.from({ length: max }, (_, i) => {
          const n = i + 1;
          const filled = n <= current;
          const star = (
            <Star
              className={cn(starSizes[size], filled ? "fill-amber-400 text-amber-500" : "text-muted-foreground/60")}
              aria-hidden="true"
            />
          );
          return readOnly ? (
            <span key={n}>{star}</span>
          ) : (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={n === current}
              aria-label={`${n} ${n === 1 ? "star" : "stars"}`}
              onClick={() => set(n === current ? 0 : n)}
              className="rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {star}
            </button>
          );
        })}
      </div>
    );
  },
);
Rating.displayName = "Rating";

export { Rating };
