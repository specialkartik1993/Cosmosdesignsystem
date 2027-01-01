"use client";

import * as React from "react";
import { Button } from "./button";
import { Input } from "./input";
import { escapeHtml, sanitizeHtml } from "./sanitize";
import { cn } from "./utils";
import {
  Bold, Italic, Underline, Strikethrough, AlignLeft, AlignCenter,
  AlignRight, List, ListOrdered, Link2, Image, Code, Quote,
  Heading1, Heading2, Heading3, Undo2, Redo2, Type,
  Maximize2, Minimize2, Eye, Pencil, Table2, Minus,
  Paperclip, Highlighter, SeparatorHorizontal, RemoveFormatting
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */

export type TextAlignment = "left" | "center" | "right" | "justify";
export type HeadingLevel = "h1" | "h2" | "h3" | null;
export type EditorViewMode = "edit" | "preview" | "split";

export interface ToolbarAction {
  /** Icon component */
  icon: React.ComponentType<{ className?: string }>;
  /** Tooltip label */
  label: string;
  /** Keyboard shortcut hint */
  shortcut?: string;
  /** Whether the action is currently active/pressed */
  active?: boolean;
  /** Whether the action is disabled */
  disabled?: boolean;
  /** Click handler */
  onClick?: () => void;
}

export interface RichTextEditorProps {
  /** Content as HTML */
  value?: string;
  /** Starting content when uncontrolled */
  defaultValue?: string;
  /** Called with sanitized HTML, or an empty string when nothing is left */
  onChange?: (value: string) => void;
  /** Placeholder text */
  placeholder?: string;
  /** Toolbar configuration: "full" | "compact" | "minimal" */
  toolbar?: "full" | "compact" | "minimal";
  /** Turn `## `, `### `, `- `, `1. ` and `> ` at the start of a line into formatting. On by default. */
  enableMarkdownShortcuts?: boolean;
  /** Show the word and character count. On by default. */
  enableWordCount?: boolean;
  /** Enable fullscreen toggle */
  enableFullscreen?: boolean;
  /** Enable view mode toggle (edit/preview/split) */
  enableViewModes?: boolean;
  /** Min height in pixels */
  minHeight?: number;
  /** Max height in pixels */
  maxHeight?: number;
  /** Read-only mode */
  readOnly?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Name of a hidden input holding the HTML */
  name?: string;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  /** Additional className */
  className?: string;
}

/** Plain text of some HTML. Block ends become line breaks, so words in two paragraphs are not joined. */
function htmlToText(html: string): string {
  return html
    .replace(/<br\s*\/?>|<\/(p|div|li|h[1-6]|blockquote|pre|tr|td|th)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}
const countWords = (html: string) => htmlToText(html).split(/\s+/).filter(Boolean).length;
const countChars = (html: string) => Array.from(htmlToText(html).replace(/\n/g, "")).length;

/** Typography for editor content. Tailwind's reset removes list markers and heading sizes. */
const CONTENT_STYLES =
  "[&_h1]:text-2xl [&_h1]:font-semibold [&_h2]:mt-3 [&_h2]:text-xl [&_h2]:font-semibold [&_h3]:mt-2 [&_h3]:text-lg [&_h3]:font-semibold [&_p]:my-1 [&_ul]:my-1 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_blockquote]:my-2 [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_blockquote]:text-muted-foreground [&_a]:text-primary [&_a]:underline [&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.9em] [&_hr]:my-4 [&_img]:max-w-full";

/* ------------------------------------------------------------------ */
/*  Sub-component: RichTextToolbar                                      */
/* ------------------------------------------------------------------ */

export interface RichTextToolbarProps {
  /** Grouped toolbar actions */
  groups: ToolbarAction[][];
  /** Additional className */
  className?: string;
}

export function RichTextToolbar({ groups, className }: RichTextToolbarProps) {
  const [current, setCurrent] = React.useState("0-0"); // one tab stop; the arrow keys move between buttons
  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      onKeyDown={(e) => {
        const buttons = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"));
        const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
        const to = e.key === "ArrowRight" ? (at + 1) % buttons.length : e.key === "ArrowLeft" ? (at - 1 + buttons.length) % buttons.length : e.key === "Home" ? 0 : e.key === "End" ? buttons.length - 1 : -1;
        if (at < 0 || to < 0) return;
        e.preventDefault();
        buttons[to].focus();
      }}
      className={cn("flex flex-wrap items-center gap-0.5 px-2 py-1.5 border-b border-border bg-muted/20", className)}
    >
      {groups.map((group, gi) => (
        <React.Fragment key={gi}>
          {gi > 0 && <div className="w-px h-5 bg-border mx-1" />}
          {group.map((action, ai) => (
            <button type="button"
              key={ai}
              tabIndex={current === `${gi}-${ai}` ? 0 : -1}
              onFocus={() => setCurrent(`${gi}-${ai}`)}
              onMouseDown={(e) => e.preventDefault()} // keeps the text selection
              onClick={action.onClick}
              aria-label={action.label}
              aria-pressed={action.active}
              disabled={action.disabled}
              className={cn(
                "p-1.5 rounded-md transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-ring",
                action.active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent/50",
                action.disabled && "opacity-40 cursor-not-allowed"
              )}
              title={action.shortcut ? `${action.label} (${action.shortcut})` : action.label}
            >
              <action.icon className="w-4 h-4" aria-hidden="true" />
            </button>
          ))}
        </React.Fragment>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-component: RichTextEditorContent                                */
/* ------------------------------------------------------------------ */

export interface RichTextEditorContentProps extends Omit<React.ComponentPropsWithoutRef<"div">, "onChange" | "children" | "defaultValue"> {
  value?: string;
  /** Called with sanitized HTML, or an empty string when nothing is left */
  onChange?: (value: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  disabled?: boolean;
  minHeight?: number;
  maxHeight?: number;
}

export const RichTextEditorContent = React.forwardRef<HTMLDivElement, RichTextEditorContentProps>(
  ({ value = "", onChange, placeholder, readOnly, disabled, minHeight = 200, maxHeight, className, onInput, onPaste, style, ...props }, forwarded) => {
    const ref = React.useRef<HTMLDivElement | null>(null);
    const emitted = React.useRef<string | null>(null);
    // React must never rewrite this element while someone types, or the caret jumps to the start.
    const [initial] = React.useState(() => ({ __html: sanitizeHtml(value) }));
    const [empty, setEmpty] = React.useState(() => !value);

    React.useEffect(() => {
      const el = ref.current;
      if (!el || value === emitted.current) return; // our own change coming back
      const html = sanitizeHtml(value);
      if (el.innerHTML !== html) el.innerHTML = html;
      emitted.current = value;
      setEmpty(!html);
    }, [value]);

    return (
      <div
        ref={(node) => {
          ref.current = node;
          if (typeof forwarded === "function") forwarded(node);
          else if (forwarded) forwarded.current = node;
        }}
        role="textbox"
        aria-multiline="true"
        aria-readonly={readOnly || undefined}
        aria-disabled={disabled || undefined}
        aria-placeholder={placeholder}
        tabIndex={disabled ? -1 : 0}
        contentEditable={!readOnly && !disabled}
        suppressContentEditableWarning
        suppressHydrationWarning
        dangerouslySetInnerHTML={initial}
        data-placeholder={placeholder}
        data-empty={empty || undefined}
        {...props}
        onInput={(e) => {
          onInput?.(e);
          const raw = e.currentTarget.innerHTML.replace(/\u200b/g, "");
          const html = /^(<(p|div)>)?(<br\/?>)?(<\/(p|div)>)?$/i.test(raw) ? "" : sanitizeHtml(raw); // browsers leave a lone <br> behind
          emitted.current = html;
          setEmpty(!html);
          onChange?.(html);
        }}
        onPaste={(e) => {
          onPaste?.(e);
          // Pasted HTML is untrusted: insert it through the sanitizer instead of the browser default.
          const html = e.clipboardData.getData("text/html");
          if (!html || e.defaultPrevented) return;
          e.preventDefault();
          document.execCommand("insertHTML", false, sanitizeHtml(html));
        }}
        className={cn(
          "relative px-4 py-3 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
          CONTENT_STYLES,
          "data-[empty]:before:pointer-events-none data-[empty]:before:absolute data-[empty]:before:text-muted-foreground data-[empty]:before:content-[attr(data-placeholder)]",
          readOnly && "cursor-default",
          disabled && "cursor-not-allowed opacity-50",
          className,
        )}
        style={{ minHeight, maxHeight, overflowY: maxHeight ? "auto" : undefined, ...style }}
      />
    );
  },
);
RichTextEditorContent.displayName = "RichTextEditorContent";

/* ------------------------------------------------------------------ */
/*  Sub-component: RichTextStatusBar                                    */
/* ------------------------------------------------------------------ */

export interface RichTextStatusBarProps {
  wordCount?: number;
  charCount?: number;
  viewMode?: EditorViewMode;
  onViewModeChange?: (mode: EditorViewMode) => void;
  isFullscreen?: boolean;
  onFullscreenToggle?: () => void;
  enableViewModes?: boolean;
  enableFullscreen?: boolean;
  className?: string;
}

export function RichTextStatusBar({
  wordCount, charCount, viewMode = "edit", onViewModeChange,
  isFullscreen, onFullscreenToggle,
  enableViewModes, enableFullscreen, className,
}: RichTextStatusBarProps) {
  return (
    <div className={cn("flex items-center justify-between px-3 py-1.5 border-t border-border bg-muted/20 text-xs text-muted-foreground", className)}>
      <div className="flex items-center gap-3">
        {wordCount !== undefined && <span>{wordCount} {wordCount === 1 ? "word" : "words"}</span>}
        {charCount !== undefined && <span>{charCount} {charCount === 1 ? "character" : "characters"}</span>}
      </div>
      <div className="flex items-center gap-1">
        {enableViewModes && (
          <div className="flex rounded-md bg-muted/50 p-0.5 gap-0.5 border border-border mr-2">
            {([
              { mode: "edit" as const, icon: Pencil, label: "Edit" },
              { mode: "preview" as const, icon: Eye, label: "Preview" },
              { mode: "split" as const, icon: Minus, label: "Split" },
            ]).map((v) => (
              <button type="button"
                key={v.mode}
                aria-pressed={viewMode === v.mode}
                onClick={() => onViewModeChange?.(v.mode)}
                className={cn(
                  "px-2 py-0.5 rounded text-xs cursor-pointer transition-colors",
                  viewMode === v.mode ? "bg-card shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"
                )}
                style={{ fontWeight: viewMode === v.mode ? 600 : 400 }}
              >
                {v.label}
              </button>
            ))}
          </div>
        )}
        {enableFullscreen && (
          <button type="button" aria-label={isFullscreen ? "Exit full screen" : "Full screen"} onClick={onFullscreenToggle} className="p-1 rounded hover:bg-accent/50 cursor-pointer">
            {isFullscreen ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hook: useRichTextEditor                                             */
/* ------------------------------------------------------------------ */

export interface UseRichTextEditorOptions {
  initialContent?: string;
  initialFormats?: string[];
}

/**
 * State for building your own toolbar. It tracks which buttons look pressed but does not format text:
 * for a working editor use `RichTextEditor`.
 */
export function useRichTextEditor(options: UseRichTextEditorOptions = {}) {
  const { initialContent = "", initialFormats = [] } = options;
  const [content, setContent] = React.useState(initialContent);
  const [activeFormats, setActiveFormats] = React.useState<Set<string>>(new Set(initialFormats));
  const [alignment, setAlignment] = React.useState<TextAlignment>("left");
  const [heading, setHeading] = React.useState<HeadingLevel>(null);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<EditorViewMode>("edit");

  const toggleFormat = React.useCallback((format: string) => {
    setActiveFormats((prev) => {
      const next = new Set(prev);
      next.has(format) ? next.delete(format) : next.add(format);
      return next;
    });
  }, []);

  const wordCount = React.useMemo(() => countWords(content), [content]);
  const charCount = React.useMemo(() => countChars(content), [content]);

  /** Build toolbar action groups */
  const getToolbarGroups = React.useCallback((): ToolbarAction[][] => {
    return [
      [
        { icon: Undo2, label: "Undo", shortcut: "⌘Z", onClick: () => document.execCommand("undo") },
        { icon: Redo2, label: "Redo", shortcut: "⌘⇧Z", onClick: () => document.execCommand("redo") },
      ],
      [
        { icon: Bold, label: "Bold", shortcut: "⌘B", active: activeFormats.has("bold"), onClick: () => toggleFormat("bold") },
        { icon: Italic, label: "Italic", shortcut: "⌘I", active: activeFormats.has("italic"), onClick: () => toggleFormat("italic") },
        { icon: Underline, label: "Underline", shortcut: "⌘U", active: activeFormats.has("underline"), onClick: () => toggleFormat("underline") },
        { icon: Strikethrough, label: "Strikethrough", active: activeFormats.has("strike"), onClick: () => toggleFormat("strike") },
        { icon: Highlighter, label: "Highlight", active: activeFormats.has("highlight"), onClick: () => toggleFormat("highlight") },
        { icon: Code, label: "Inline Code", shortcut: "⌘E", active: activeFormats.has("code"), onClick: () => toggleFormat("code") },
      ],
      [
        { icon: AlignLeft, label: "Align Left", active: alignment === "left", onClick: () => setAlignment("left") },
        { icon: AlignCenter, label: "Align Center", active: alignment === "center", onClick: () => setAlignment("center") },
        { icon: AlignRight, label: "Align Right", active: alignment === "right", onClick: () => setAlignment("right") },
      ],
      [
        { icon: List, label: "Bullet List", onClick: () => {} },
        { icon: ListOrdered, label: "Numbered List", onClick: () => {} },
        { icon: Quote, label: "Blockquote", onClick: () => {} },
        { icon: SeparatorHorizontal, label: "Horizontal Rule", onClick: () => {} },
        { icon: Table2, label: "Table", onClick: () => {} },
      ],
      [
        { icon: Link2, label: "Link", shortcut: "⌘K", onClick: () => {} },
        { icon: Image, label: "Image", onClick: () => {} },
        { icon: Paperclip, label: "Attachment", onClick: () => {} },
      ],
    ];
  }, [activeFormats, alignment, toggleFormat]);

  return {
    content, setContent,
    activeFormats, toggleFormat,
    alignment, setAlignment,
    heading, setHeading,
    isFullscreen, setIsFullscreen,
    viewMode, setViewMode,
    wordCount, charCount,
    getToolbarGroups,
  };
}

/* ------------------------------------------------------------------ */
/*  RichTextEditor                                                      */
/* ------------------------------------------------------------------ */

const exec = (command: string, value?: string) => document.execCommand(command, false, value);
const ACTIVE_TAGS = ["h2", "h3", "blockquote", "ul", "ol", "a", "code"] as const;
const INLINE_COMMANDS = ["bold", "italic", "underline", "strikeThrough"] as const;
const MARKDOWN: Record<string, () => void> = {
  "##": () => exec("formatBlock", "h2"),
  "###": () => exec("formatBlock", "h3"),
  ">": () => exec("formatBlock", "blockquote"),
  "-": () => exec("insertUnorderedList"),
  "*": () => exec("insertUnorderedList"),
  "1.": () => exec("insertOrderedList"),
};

/** Adds https:// to a bare domain. Returns null for anything that is not a web, mail, phone or same-site link. */
function normalizeLink(input: string): string | null {
  const url = input.trim();
  if (!url || /\s/.test(url)) return null;
  if (/^(https?:\/\/|mailto:|tel:|#|\/)/i.test(url)) return url;
  return /^[a-z][a-z0-9+.-]*:(?!\d)/i.test(url) ? null : `https://${url}`;
}

/** RichTextEditor: formatted text with headings, lists, quotes, code and links. Reads and writes sanitized HTML. */
export const RichTextEditor = React.forwardRef<HTMLDivElement, RichTextEditorProps>(
  (
    {
      value, defaultValue = "", onChange, placeholder = "Start writing…", toolbar = "full", enableMarkdownShortcuts = true, enableWordCount = true,
      enableFullscreen = false, enableViewModes = false, minHeight = 200, maxHeight, readOnly = false, disabled = false, name, id, className,
      "aria-label": ariaLabel, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid,
    },
    ref,
  ) => {
    const [inner, setInner] = React.useState(defaultValue);
    const html = value ?? inner;
    const editor = React.useRef<HTMLDivElement>(null);
    const savedRange = React.useRef<Range | null>(null);
    const [active, setActive] = React.useState<Set<string>>(new Set());
    const [link, setLink] = React.useState<string | null>(null); // text of the link field, null while closed
    const [linkInvalid, setLinkInvalid] = React.useState(false);
    const [viewMode, setViewMode] = React.useState<EditorViewMode>("edit");
    const [fullscreen, setFullscreen] = React.useState(false);
    const locked = readOnly || disabled;

    const closest = (selector: string): Element | null => {
      const node = window.getSelection()?.anchorNode;
      const el = node instanceof Element ? node : node?.parentElement;
      const found = el?.closest(selector) ?? null;
      return found && found !== editor.current && editor.current?.contains(found) ? found : null;
    };

    const refresh = () => {
      const node = window.getSelection()?.anchorNode;
      if (!node || !editor.current?.contains(node)) return;
      const next = new Set<string>();
      for (const tag of ACTIVE_TAGS) if (closest(tag)) next.add(tag);
      for (const command of INLINE_COMMANDS) if (document.queryCommandState?.(command)) next.add(command);
      setActive((prev) => (prev.size === next.size && [...next].every((x) => prev.has(x)) ? prev : next));
    };
    React.useEffect(() => {
      if (locked) return;
      document.addEventListener("selectionchange", refresh);
      return () => document.removeEventListener("selectionchange", refresh);
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [locked]);

    React.useEffect(() => {
      if (!fullscreen) return;
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => { document.body.style.overflow = previous; };
    }, [fullscreen]);

    const run = (action: () => void) => {
      if (locked) return;
      editor.current?.focus();
      exec("styleWithCSS", "false"); // real tags: inline styles would not survive the sanitizer
      action();
      refresh();
    };
    const block = (tag: string) => run(() => exec("formatBlock", closest(tag) ? "p" : tag));
    const quote = () => run(() => (closest("blockquote") ? exec("outdent") : exec("formatBlock", "blockquote")));
    const code = () =>
      run(() => {
        const selection = window.getSelection();
        if (!selection?.rangeCount) return;
        const existing = closest("code");
        if (existing) {
          const text = existing.textContent ?? "";
          selection.getRangeAt(0).selectNode(existing);
          exec("insertHTML", escapeHtml(text));
          return;
        }
        const text = selection.toString();
        // Chrome turns a lone <code> into a styled span; the zero-width space stops that, and is removed from the value.
        if (text) exec("insertHTML", `<code>${escapeHtml(text)}</code>\u200b`);
      });

    const openLink = () => {
      const selection = window.getSelection();
      if (!selection?.rangeCount || !editor.current?.contains(selection.anchorNode)) {
        editor.current?.focus();
      }
      const now = window.getSelection();
      savedRange.current = now?.rangeCount ? now.getRangeAt(0).cloneRange() : null;
      setLinkInvalid(false);
      setLink(closest("a")?.getAttribute("href") ?? "");
    };
    const closeLink = () => {
      setLink(null);
      editor.current?.focus();
      const selection = window.getSelection();
      if (savedRange.current && selection) {
        selection.removeAllRanges();
        selection.addRange(savedRange.current);
      }
    };
    const selectLink = () => {
      const anchor = closest("a");
      if (anchor) window.getSelection()?.getRangeAt(0).selectNodeContents(anchor);
    };
    const applyLink = () => {
      const url = normalizeLink(link ?? "");
      if (!url) return setLinkInvalid(true);
      closeLink();
      run(() => {
        selectLink();
        if (window.getSelection()?.isCollapsed) exec("insertHTML", `<a href="${escapeHtml(url)}">${escapeHtml(url)}</a>`);
        else exec("createLink", url);
      });
    };
    const removeLink = () => {
      closeLink();
      run(() => { selectLink(); exec("unlink"); });
    };

    const mark = (key: string, icon: ToolbarAction["icon"], label: string, command: string, shortcut?: string): ToolbarAction => ({ icon, label, shortcut, active: active.has(key), onClick: () => run(() => exec(command)) });
    const basics = [mark("bold", Bold, "Bold", "bold", "⌘/Ctrl+B"), mark("italic", Italic, "Italic", "italic", "⌘/Ctrl+I")];
    const underline = mark("underline", Underline, "Underline", "underline", "⌘/Ctrl+U");
    const lists = [mark("ul", List, "Bullet list", "insertUnorderedList"), mark("ol", ListOrdered, "Numbered list", "insertOrderedList")];
    const linkAction: ToolbarAction = { icon: Link2, label: "Link", shortcut: "⌘/Ctrl+K", active: active.has("a"), onClick: openLink };
    const groups: ToolbarAction[][] =
      toolbar === "minimal"
        ? [[...basics, linkAction]]
        : toolbar === "compact"
          ? [[...basics, underline], lists, [linkAction]]
          : [
              [{ icon: Undo2, label: "Undo", shortcut: "⌘/Ctrl+Z", onClick: () => run(() => exec("undo")) }, { icon: Redo2, label: "Redo", shortcut: "⌘/Ctrl+Shift+Z", onClick: () => run(() => exec("redo")) }],
              [{ icon: Heading2, label: "Heading 2", active: active.has("h2"), onClick: () => block("h2") }, { icon: Heading3, label: "Heading 3", active: active.has("h3"), onClick: () => block("h3") }],
              [...basics, underline, mark("strikeThrough", Strikethrough, "Strikethrough", "strikeThrough"), { icon: Code, label: "Inline code", shortcut: "⌘/Ctrl+E", active: active.has("code"), onClick: code }],
              [...lists, { icon: Quote, label: "Quote", active: active.has("blockquote"), onClick: quote }, { icon: SeparatorHorizontal, label: "Divider", onClick: () => run(() => exec("insertHorizontalRule")) }],
              [linkAction, { icon: RemoveFormatting, label: "Clear formatting", onClick: () => run(() => exec("removeFormat")) }],
            ];

    const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (locked || e.nativeEvent.isComposing) return;
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey) {
        const key = e.key.toLowerCase();
        if (key === "k" || (key === "e" && toolbar === "full")) {
          e.preventDefault();
          e.stopPropagation(); // or a page-wide ⌘K search would open as well
          if (key === "k") openLink();
          else code();
        }
        return;
      }
      if (e.key !== " " || !enableMarkdownShortcuts) return;
      const selection = window.getSelection();
      if (!selection?.isCollapsed || !selection.anchorNode || closest("code, li")) return;
      const start = closest("p, div, h1, h2, h3, blockquote") ?? editor.current!;
      const before = document.createRange();
      before.setStart(start, 0);
      before.setEnd(selection.anchorNode, selection.anchorOffset);
      const apply = MARKDOWN[before.toString()];
      if (!apply || before.cloneContents().querySelector("br, p, div")) return;
      e.preventDefault();
      selection.removeAllRanges();
      selection.addRange(before);
      exec("delete");
      apply();
      refresh();
    };

    return (
      <div
        ref={ref}
        data-slot="rich-text-editor"
        onKeyDown={(e) => {
          if (e.key !== "Escape" || !fullscreen) return;
          e.stopPropagation();
          setFullscreen(false);
        }}
        className={cn("flex w-full flex-col overflow-hidden rounded-lg border bg-card text-card-foreground", invalid && "border-destructive", className, fullscreen && "fixed inset-0 z-50 m-0 rounded-none border-0")}
      >
        {!locked && viewMode !== "preview" && <RichTextToolbar groups={groups} />}
        {link !== null && (
          <div className="flex flex-wrap items-center gap-2 border-b p-2">
            <Input
              autoFocus
              size="sm"
              className="w-64"
              aria-label="Link address"
              aria-invalid={linkInvalid || undefined}
              placeholder="example.com"
              value={link}
              onChange={(e) => { setLink(e.target.value); setLinkInvalid(false); }}
              onKeyDown={(e) => {
                if (e.key === "Enter") { e.preventDefault(); applyLink(); }
                if (e.key === "Escape") { e.stopPropagation(); closeLink(); }
              }}
            />
            <Button type="button" size="sm" onClick={applyLink}>Apply</Button>
            {active.has("a") && <Button type="button" size="sm" variant="outline" onClick={removeLink}>Remove link</Button>}
            <Button type="button" size="sm" variant="ghost" onClick={closeLink}>Cancel</Button>
            {linkInvalid && <span role="alert" className="text-sm text-destructive dark:text-red-400">Enter a web address, email or phone link.</span>}
          </div>
        )}
        <div className={cn("grid min-h-0 flex-1", viewMode === "split" && "divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0", fullscreen && "overflow-auto")}>
          {/* Hidden rather than unmounted in preview, so undo history survives. */}
          <div className={cn("min-w-0", viewMode === "preview" && "hidden")}>
            <RichTextEditorContent
              ref={editor}
              id={id}
              aria-label={ariaLabel ?? (labelledBy ? undefined : "Rich text")}
              aria-labelledby={labelledBy}
              aria-describedby={describedBy}
              aria-invalid={invalid}
              value={html}
              onChange={(next) => { if (value === undefined) setInner(next); onChange?.(next); }}
              onFocus={() => { if (!locked) exec("defaultParagraphSeparator", "p"); }}
              onKeyDown={onKeyDown}
              placeholder={placeholder}
              readOnly={readOnly}
              disabled={disabled}
              minHeight={minHeight}
              maxHeight={fullscreen ? undefined : maxHeight}
            />
          </div>
          {viewMode !== "edit" && (
            <div role="region" aria-label="Preview" tabIndex={0} className={cn("min-w-0 px-4 py-3 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset", CONTENT_STYLES)} style={{ minHeight, maxHeight: fullscreen ? undefined : maxHeight, overflowY: "auto" }} dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />
          )}
        </div>
        {(enableWordCount || enableViewModes || enableFullscreen) && (
          <RichTextStatusBar
            wordCount={enableWordCount ? countWords(html) : undefined}
            charCount={enableWordCount ? countChars(html) : undefined}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            enableViewModes={enableViewModes}
            enableFullscreen={enableFullscreen}
            isFullscreen={fullscreen}
            onFullscreenToggle={() => setFullscreen((f) => !f)}
          />
        )}
        {name && <input type="hidden" name={name} value={html} disabled={disabled} />}
      </div>
    );
  },
);
RichTextEditor.displayName = "RichTextEditor";


