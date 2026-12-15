import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, type inputVariants } from "./input";
import type { VariantProps } from "class-variance-authority";
import { cn } from "./utils";

/** PasswordInput: Input with a show/hide toggle. Defaults to autoComplete="current-password". */
const PasswordInput = React.forwardRef<HTMLInputElement, Omit<React.ComponentProps<"input">, "type" | "size"> & VariantProps<typeof inputVariants>>(
  ({ className, ...props }, ref) => {
    const [visible, setVisible] = React.useState(false);
    return (
      <div data-slot="password-input" className="relative">
        <Input
          ref={ref}
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          className={cn("pr-10", className)}
          {...props}
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-sm p-1 text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {visible ? <EyeOff className="size-4" aria-hidden="true" /> : <Eye className="size-4" aria-hidden="true" />}
        </button>
      </div>
    );
  },
);
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
