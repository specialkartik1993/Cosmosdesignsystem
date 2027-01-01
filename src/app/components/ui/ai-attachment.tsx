"use client";

import * as React from "react";
import { File, FileText, Image as ImageIcon, Loader2, RotateCw, TriangleAlert, X } from "lucide-react";
import { cn } from "./utils";

type AttachmentStatus = "uploading" | "ready" | "error";

type AttachmentChipProps = React.ComponentPropsWithoutRef<"div"> & {
  name: string;
  /** MIME type, used to choose the icon. */
  type?: string;
  /** Size in bytes. */
  size?: number;
  status?: AttachmentStatus;
  /** Upload progress from 0 to 100. Left out, the chip shows a spinner. */
  progress?: number;
  /** Shown when `status` is `error`. */
  error?: string;
  /** Thumbnail for images. */
  previewUrl?: string;
  onRemove?: () => void;
  onRetry?: () => void;
};

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  const units = ["KB", "MB", "GB", "TB"];
  let v = n / 1024;
  let i = 0;
  while (v >= 1023.95 && i < units.length - 1) {
    v /= 1024;
    i++;
  }
  return `${v < 10 ? v.toFixed(1) : Math.round(v)} ${units[i]}`;
}

const action = "inline-flex size-6 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-3.5";

/** AttachmentChip: a file attached to a prompt, with upload progress, failure and remove states. */
const AttachmentChip = React.forwardRef<HTMLDivElement, AttachmentChipProps>(
  ({ name, type = "", size, status = "ready", progress, error = "Upload failed", previewUrl, onRemove, onRetry, className, ...props }, ref) => {
    const Icon = type.startsWith("image/") ? ImageIcon : type.startsWith("text/") || type === "application/pdf" ? FileText : File;
    const pct = progress === undefined ? undefined : Math.min(100, Math.max(0, Math.round(progress)));
    const detail = status === "uploading" ? (pct === undefined ? "Uploading…" : `Uploading ${pct}%`) : status === "error" ? error : size !== undefined ? formatBytes(size) : null;
    return (
      <div
        ref={ref}
        data-slot="attachment-chip"
        data-status={status}
        className={cn("inline-flex max-w-64 items-center gap-2 rounded-lg border bg-card p-1.5 text-card-foreground", status === "error" && "border-destructive", className)}
        {...props}
      >
        <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted text-muted-foreground [&_svg]:size-4" aria-hidden="true">
          {status === "uploading" ? <Loader2 className="motion-safe:animate-spin" /> : status === "error" ? <TriangleAlert /> : previewUrl ? <img src={previewUrl} alt="" className="size-full object-cover" /> : <Icon />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm" title={name}>{name}</span>
          {detail && <span className={cn("block truncate text-xs", status === "error" ? "text-destructive dark:text-red-400" : "text-muted-foreground")}>{detail}</span>}
        </span>
        {/* Announces state changes only, not every percent. */}
        <span role="status" className="sr-only">{status === "uploading" ? `Uploading ${name}` : status === "error" ? `${name}: ${error}` : ""}</span>
        {status === "error" && onRetry && <button type="button" className={action} aria-label={`Retry ${name}`} onClick={onRetry}><RotateCw aria-hidden="true" /></button>}
        {onRemove && <button type="button" className={action} aria-label={`Remove ${name}`} onClick={onRemove}><X aria-hidden="true" /></button>}
      </div>
    );
  },
);
AttachmentChip.displayName = "AttachmentChip";

export { AttachmentChip };
export type { AttachmentChipProps, AttachmentStatus };
