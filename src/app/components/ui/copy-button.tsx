import * as React from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "./button";

type CopyButtonProps = Omit<React.ComponentProps<typeof Button>, "onClick" | "children"> & {
  /** Text written to the clipboard. */
  value: string;
  /** Milliseconds the success state stays visible. */
  resetAfter?: number;
  onCopy?: (value: string) => void;
};

/** CopyButton: copies `value` to the clipboard and confirms with a check icon and live announcement. */
const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  ({ value, resetAfter = 1800, onCopy, variant = "ghost", size = "icon", ...props }, ref) => {
    const [copied, setCopied] = React.useState(false);
    React.useEffect(() => {
      if (!copied) return;
      const t = setTimeout(() => setCopied(false), resetAfter);
      return () => clearTimeout(t);
    }, [copied, resetAfter]);
    return (
      <Button
        ref={ref}
        type="button"
        variant={variant}
        size={size}
        aria-label={copied ? "Copied" : "Copy to clipboard"}
        data-slot="copy-button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            onCopy?.(value);
          } catch {
            setCopied(false);
          }
        }}
        {...props}
      >
        {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        <span role="status" className="sr-only">{copied ? "Copied" : ""}</span>
      </Button>
    );
  },
);
CopyButton.displayName = "CopyButton";

export { CopyButton };
