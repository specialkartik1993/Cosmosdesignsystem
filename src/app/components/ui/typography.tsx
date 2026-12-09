import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const headingVariants = cva("text-foreground tracking-tight font-semibold", {
  variants: {
    size: {
      display: "text-5xl leading-[1.1] md:text-6xl",
      h1: "text-4xl leading-tight",
      h2: "text-3xl leading-tight",
      h3: "text-2xl leading-snug",
      h4: "text-xl leading-snug",
      h5: "text-lg leading-snug",
      h6: "text-base leading-snug",
    },
  },
  defaultVariants: { size: "h2" },
});

type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

type HeadingProps = Omit<React.ComponentProps<"h2">, "ref"> &
  VariantProps<typeof headingVariants> & {
    /** Semantic heading level (h1-h6). Independent from the visual `size`. */
    level?: HeadingLevel;
  };

/** Heading: semantic level (`level`) is separate from visual size (`size`). */
const Heading = React.forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ className, size, level = 2, ...props }, ref) => {
    const Tag = `h${level}` as "h2";
    return (
      <Tag
        ref={ref}
        data-slot="heading"
        className={cn(headingVariants({ size: size ?? (`h${level}` as "h2") }), className)}
        {...props}
      />
    );
  },
);
Heading.displayName = "Heading";

const textVariants = cva("", {
  variants: {
    variant: {
      body: "text-base leading-7 text-foreground",
      lead: "text-xl leading-8 text-muted-foreground",
      small: "text-sm leading-6 text-foreground",
      muted: "text-sm leading-6 text-muted-foreground",
      caption: "text-xs leading-5 text-muted-foreground",
      overline: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
    },
  },
  defaultVariants: { variant: "body" },
});

type TextProps = React.ComponentProps<"p"> & VariantProps<typeof textVariants>;

/** Text: body copy in one of several type styles. */
const Text = React.forwardRef<HTMLParagraphElement, TextProps>(
  ({ className, variant, ...props }, ref) => (
    <p ref={ref} data-slot="text" className={cn(textVariants({ variant }), className)} {...props} />
  ),
);
Text.displayName = "Text";

/** InlineCode: monospace snippet inside running text. */
const InlineCode = React.forwardRef<HTMLElement, React.ComponentProps<"code">>(
  ({ className, ...props }, ref) => (
    <code
      ref={ref}
      data-slot="inline-code"
      className={cn("rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em] text-foreground", className)}
      {...props}
    />
  ),
);
InlineCode.displayName = "InlineCode";

/** Blockquote: pulled quote with a leading accent rule. */
const Blockquote = React.forwardRef<HTMLQuoteElement, React.ComponentProps<"blockquote">>(
  ({ className, ...props }, ref) => (
    <blockquote
      ref={ref}
      data-slot="blockquote"
      className={cn("border-l-2 border-primary pl-4 italic text-muted-foreground", className)}
      {...props}
    />
  ),
);
Blockquote.displayName = "Blockquote";

export { Heading, Text, InlineCode, Blockquote, headingVariants, textVariants };
