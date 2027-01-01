"use client";

import * as React from "react";
import type { AISource } from "./ai-response";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";
import { cn } from "./utils";

/** Sources often come from a model, so only http(s) links are ever rendered. */
function parseUrl(url?: string): URL | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u : null;
  } catch {
    return null;
  }
}

const hostOf = (u: URL) => u.hostname.replace(/^www\./, "");

type CitationProps = Omit<React.ComponentPropsWithoutRef<"a">, "href" | "children"> & {
  /** Number shown in the marker. Match it to the source's position in `CitationList`. */
  index: number;
  source: AISource;
};

/** Citation: an inline numbered marker that previews its source on hover or focus and links to it. */
const Citation = React.forwardRef<HTMLAnchorElement, CitationProps>(({ index, source, className, ...props }, ref) => {
  const url = parseUrl(source.url);
  return (
    <HoverCard openDelay={150} closeDelay={100}>
      <HoverCardTrigger asChild>
        <a
          ref={ref}
          data-slot="citation"
          aria-label={`Source ${index}: ${source.title}`}
          {...(url ? { href: url.href, target: "_blank", rel: "noopener noreferrer" } : { role: "note", tabIndex: 0 })}
          className={cn(
            "mx-0.5 inline-flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded bg-muted px-1 align-text-top text-[0.6875rem] font-medium text-foreground no-underline tabular-nums outline-none hover:bg-primary hover:text-primary-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
            className,
          )}
          {...props}
        >
          {index}
        </a>
      </HoverCardTrigger>
      <HoverCardContent className="w-72 space-y-1">
        <span className="block text-sm font-medium">{source.title}</span>
        {source.snippet && <span className="line-clamp-3 block text-sm text-muted-foreground">{source.snippet}</span>}
        {url && <span className="block truncate text-xs text-muted-foreground">{hostOf(url)}</span>}
      </HoverCardContent>
    </HoverCard>
  );
});
Citation.displayName = "Citation";

type CitationListProps = React.ComponentPropsWithoutRef<"section"> & {
  sources: AISource[];
  /** Heading above the list. */
  label?: string;
};

/** CitationList: the numbered sources behind an answer. Positions match `Citation` indexes. */
const CitationList = React.forwardRef<HTMLElement, CitationListProps>(({ sources, label = "Sources", className, ...props }, ref) => {
  if (!sources.length) return null;
  return (
    <section ref={ref} aria-label={label} data-slot="citation-list" className={cn("space-y-2", className)} {...props}>
      <div className="text-xs font-medium text-muted-foreground" aria-hidden="true">{label}</div>
      <ol className="space-y-1">
        {sources.map((s, i) => {
          const url = parseUrl(s.url);
          return (
            <li key={i} className="flex items-baseline gap-2 text-sm">
              <span className="w-5 shrink-0 text-right text-xs text-muted-foreground tabular-nums" aria-hidden="true">{i + 1}.</span>
              <span className="min-w-0">
                {url ? (
                  <a href={url.href} target="_blank" rel="noopener noreferrer" className="rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50">
                    {s.title}
                  </a>
                ) : (
                  <span className="font-medium">{s.title}</span>
                )}
                {url && <span className="ml-2 text-xs text-muted-foreground">{hostOf(url)}</span>}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
});
CitationList.displayName = "CitationList";

export { Citation, CitationList };
export type { CitationProps, CitationListProps };
