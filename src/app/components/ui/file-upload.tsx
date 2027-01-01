"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "./utils";
import {
  Upload, CloudUpload, File, FileText, FileImage, FileVideo, FileAudio,
  X, Check, AlertCircle, Trash2, RotateCcw, Eye
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */

export type FileUploadStatus = "pending" | "uploading" | "success" | "error";

export interface UploadFile {
  /** Unique identifier */
  id: string;
  /** File name */
  name: string;
  /** File size in bytes */
  size: number;
  /** MIME type */
  type: string;
  /** Upload status */
  status: FileUploadStatus;
  /** Upload progress 0–100 */
  progress: number;
  /** Optional preview URL */
  previewUrl?: string;
  /** Optional error message */
  error?: string;
}

export interface FileRejection {
  file: File;
  reason: "type" | "size" | "count";
  message: string;
}

export interface FileUploadProps {
  /** Files to show. Set this to keep the list yourself; left out, the component keeps it. */
  files?: UploadFile[];
  /**
   * Sends one file. Report progress from 0 to 100, stop when `signal` aborts, and reject to show an error.
   * Without it, files are only collected: read them from `onFilesChange`.
   */
  onUpload?: (file: File, context: { onProgress: (percent: number) => void; signal: AbortSignal }) => Promise<unknown>;
  /** Called with the accepted files whenever the list the component keeps changes */
  onFilesChange?: (files: File[]) => void;
  /** Called with files that were the wrong type, too big or too many */
  onFilesReject?: (rejections: FileRejection[]) => void;
  /** Most files the list can hold */
  maxFiles?: number;
  /** Id of the drop zone, for a label */
  id?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  /** Accepted file types (e.g., "image/*,.pdf") */
  accept?: string;
  /** Max file size in bytes */
  maxSize?: number;
  /** Allow multiple files */
  multiple?: boolean;
  /** Disabled state */
  disabled?: boolean;
  /** Custom dropzone label */
  label?: string;
  /** Custom dropzone description */
  description?: string;
  /** Accepted format badges */
  formats?: string[];
  /** View mode for file list */
  viewMode?: "list" | "grid";
  /** Called with the accepted files each time some are added */
  onFilesAdd?: (files: File[]) => void;
  /** Called when a file is removed */
  onFileRemove?: (id: string) => void;
  /** Called when a file retry is requested */
  onFileRetry?: (id: string) => void;
  /** Called when all files are cleared */
  onClear?: () => void;
  /** Additional className */
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Utilities                                                           */
/* ------------------------------------------------------------------ */

/** Format bytes to human-readable size */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  if (bytes < 1073741824) return (bytes / 1048576).toFixed(1) + " MB";
  return (bytes / 1073741824).toFixed(1) + " GB";
}

/** Checks a file against an `accept` string such as "image/*,.pdf". The browser only applies `accept` to its own dialog, not to drops. */
export function matchesAccept(file: { name: string; type: string }, accept?: string): boolean {
  const rules = (accept ?? "").split(",").map((r) => r.trim().toLowerCase()).filter(Boolean);
  if (!rules.length || rules.includes("*") || rules.includes("*/*")) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((r) => (r.startsWith(".") ? name.endsWith(r) : r.endsWith("/*") ? type.startsWith(r.slice(0, -1)) : type === r));
}

/** Get icon component for a MIME type */
export function getFileIcon(type: string) {
  if (type.startsWith("image/")) return FileImage;
  if (type.startsWith("video/")) return FileVideo;
  if (type.startsWith("audio/")) return FileAudio;
  if (type.includes("pdf") || type.includes("doc") || type.includes("text")) return FileText;
  return File;
}

/** Get color classes for a MIME type */
export function getFileColor(type: string): string {
  if (type.startsWith("image/")) return "text-purple-500 bg-purple-500/10";
  if (type.startsWith("video/")) return "text-rose-500 bg-rose-500/10";
  if (type.startsWith("audio/")) return "text-amber-500 bg-amber-500/10";
  if (type.includes("zip") || type.includes("archive")) return "text-orange-500 bg-orange-500/10";
  if (type.includes("pdf")) return "text-red-500 bg-red-500/10";
  return "text-blue-500 bg-blue-500/10";
}

/** Status color mapping */
const statusColors: Record<FileUploadStatus, string> = {
  pending: "text-muted-foreground",
  uploading: "text-blue-500",
  success: "text-emerald-500",
  error: "text-red-500",
};

/* ------------------------------------------------------------------ */
/*  Sub-component: FileUploadDropzone                                   */
/* ------------------------------------------------------------------ */

export interface FileUploadDropzoneProps {
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  label?: string;
  description?: string;
  formats?: string[];
  onFilesAdd?: (files: File[]) => void;
  className?: string;
  id?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}

export function FileUploadDropzone({
  accept, multiple = true, disabled, label, description, formats, onFilesAdd, className,
  id, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid,
}: FileUploadDropzoneProps) {
  const [isDragOver, setIsDragOver] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const textId = React.useId();

  const handleDragOver = (e: React.DragEvent) => { e.preventDefault(); if (!disabled) setIsDragOver(true); };
  const handleDragLeave = () => setIsDragOver(false);
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (!disabled && e.dataTransfer.files.length > 0) {
      const dropped = Array.from(e.dataTransfer.files);
      onFilesAdd?.(multiple ? dropped : dropped.slice(0, 1));
    }
  };
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) onFilesAdd?.(Array.from(e.target.files));
    e.target.value = ""; // so choosing the same file again still fires
  };

  return (
    <motion.div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget || (e.key !== "Enter" && e.key !== " ")) return;
        e.preventDefault();
        if (!disabled) inputRef.current?.click();
      }}
      role="button"
      tabIndex={disabled ? -1 : 0}
      id={id}
      aria-disabled={disabled || undefined}
      aria-invalid={invalid}
      aria-labelledby={[labelledBy, `${textId}-label`].filter(Boolean).join(" ")}
      aria-describedby={[`${textId}-description`, describedBy].filter(Boolean).join(" ")}
      className={cn(
        "relative flex flex-col items-center justify-center py-12 px-6 rounded-2xl border-2 border-dashed border-border cursor-pointer group outline-none hover:border-primary/40 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive transition-colors",
        disabled && "opacity-50 cursor-not-allowed",
        isDragOver && "border-primary bg-primary/5",
        className
      )}
    >
      <input ref={inputRef} type="file" accept={accept} multiple={multiple} className="hidden" tabIndex={-1} onClick={(e) => e.stopPropagation()} onChange={handleInputChange} />
      <motion.div animate={{ y: isDragOver ? -8 : 0 }} transition={{ type: "spring", stiffness: 300 }}>
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/15 transition-colors">
          <CloudUpload className="w-8 h-8 text-primary" />
        </div>
      </motion.div>
      <p id={`${textId}-label`} className="text-[14px] mb-1" style={{ fontWeight: 600 }}>
        {isDragOver ? "Drop files to upload" : label || "Drag & drop files here, or click to browse"}
      </p>
      <p id={`${textId}-description`} className="text-[12px] text-muted-foreground">
        {description || "Supports all common file formats"}
      </p>
      {formats && formats.length > 0 && (
        <div className="flex items-center gap-3 mt-4">
          {formats.map((ext) => (
            <span key={ext} className="px-2 py-0.5 rounded-md bg-muted text-[9px] text-muted-foreground" style={{ fontWeight: 600 }}>
              {ext}
            </span>
          ))}
        </div>
      )}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-component: FileUploadItem                                       */
/* ------------------------------------------------------------------ */

export interface FileUploadItemProps {
  file: UploadFile;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  className?: string;
}

export function FileUploadItem({ file, onRemove, onRetry, className }: FileUploadItemProps) {
  const Icon = getFileIcon(file.type);
  const colorClass = getFileColor(file.type);

  return (
    <motion.div
      layout
      role="listitem"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl border border-border bg-card hover:bg-accent/30 transition-colors group",
        className
      )}
    >
      <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0", colorClass)}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-[12px] truncate" style={{ fontWeight: 500 }}>{file.name}</span>
          <span className="text-[10px] text-muted-foreground flex-shrink-0">{formatFileSize(file.size)}</span>
        </div>
        {file.status === "uploading" && (
          <div className="mt-1.5 flex items-center gap-2">
            <div role="progressbar" aria-label={`Uploading ${file.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(file.progress)} className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-primary rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${file.progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <span className="text-[10px] text-muted-foreground tabular-nums" style={{ fontWeight: 500 }}>
              {Math.round(file.progress)}%
            </span>
          </div>
        )}
        {file.status === "success" && (
          <span className="flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 mt-0.5" style={{ fontWeight: 500 }}>
            <Check className="w-3 h-3" />Uploaded
          </span>
        )}
        {file.status === "error" && (
          <span className="flex items-center gap-1 text-[11px] text-red-600 dark:text-red-400 mt-0.5" style={{ fontWeight: 500 }}>
            <AlertCircle className="w-3 h-3" />{file.error || "Upload failed"}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1">
        {file.status === "error" && onRetry && (
          <button type="button" onClick={() => onRetry(file.id)} className="p-1.5 rounded-lg hover:bg-accent cursor-pointer" aria-label={`Retry ${file.name}`}>
            <RotateCcw className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        )}
        {onRemove && (
          <button type="button" onClick={() => onRemove(file.id)} className="p-1.5 rounded-lg hover:bg-accent cursor-pointer" aria-label={`Remove ${file.name}`}>
            <X className="w-3.5 h-3.5 text-muted-foreground" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-component: FileUploadList                                       */
/* ------------------------------------------------------------------ */

export interface FileUploadListProps {
  files: UploadFile[];
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  className?: string;
}

export function FileUploadList({ files, onRemove, onRetry, className }: FileUploadListProps) {
  return (
    <div role="list" aria-label="Files" className={cn("space-y-2", className)}>
      <AnimatePresence>
        {files.map((file) => (
          <FileUploadItem key={file.id} file={file} onRemove={onRemove} onRetry={onRetry} />
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-component: FileUploadAvatarZone                                 */
/* ------------------------------------------------------------------ */

export interface FileUploadAvatarZoneProps {
  /** Current avatar URL */
  value?: string | null;
  /** Callback on file select */
  onChange?: (file: File | null) => void;
  /** Size in pixels */
  size?: number;
  /** Accepted types */
  accept?: string;
  /** Placeholder initials */
  initials?: string;
  className?: string;
}

export function FileUploadAvatarZone({
  value, onChange, size = 96, accept = "image/*", initials = "?", className,
}: FileUploadAvatarZoneProps) {
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [preview, setPreview] = React.useState<string | null>(value || null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreview(url);
      onChange?.(file);
    }
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={preview ? "Change picture" : "Upload a picture"}
      className={cn("relative cursor-pointer rounded-2xl outline-none group focus-visible:ring-[3px] focus-visible:ring-ring/50", className)}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        inputRef.current?.click();
      }}
      style={{ width: size, height: size }}
    >
      <input ref={inputRef} type="file" accept={accept} className="hidden" tabIndex={-1} onClick={(e) => e.stopPropagation()} onChange={handleChange} />
      <div className="w-full h-full rounded-2xl overflow-hidden border-2 border-dashed border-border group-hover:border-primary/40 transition-colors">
        {preview ? (
          <img src={preview} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-muted/50 flex items-center justify-center text-muted-foreground text-[20px]" style={{ fontWeight: 700 }}>
            {initials}
          </div>
        )}
      </div>
      <div className="absolute inset-0 rounded-2xl bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <Upload className="w-5 h-5 text-white" />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hook: useFileUpload                                                 */
/* ------------------------------------------------------------------ */

/** Demo helper: `useFileUpload` only simulates progress and never sends a file. For real uploads use `FileUpload` with `onUpload`. */
export interface UseFileUploadOptions {
  /** Simulated upload duration in ms (for demo) */
  simulateDelay?: number;
  /** Max file size in bytes */
  maxSize?: number;
  /** Accepted MIME type patterns */
  acceptTypes?: string[];
}

/** Simulated upload state for prototypes. Nothing is sent anywhere: use `FileUpload` with `onUpload` for real uploads. */
export function useFileUpload(options: UseFileUploadOptions = {}) {
  const { simulateDelay = 200, maxSize, acceptTypes } = options;
  const [files, setFiles] = React.useState<UploadFile[]>([]);

  const simulate = React.useCallback((id: string) => {
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15 + 5;
      if (progress >= 100) clearInterval(interval);
      const next = progress >= 100 ? { progress: 100, status: "success" as const } : { progress };
      setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, ...next } : f)));
    }, simulateDelay);
  }, [simulateDelay]);

  const addFiles = React.useCallback((newFiles: File[]) => {
    const additions: UploadFile[] = newFiles.map((f, i) => {
      const id = `upload-${Date.now()}-${i}`;
      const isValid = (!maxSize || f.size <= maxSize) &&
        (!acceptTypes || acceptTypes.some((t) => f.type.match(new RegExp(t.replace("*", ".*")))));
      return {
        id,
        name: f.name,
        size: f.size,
        type: f.type || "application/octet-stream",
        status: isValid ? ("uploading" as const) : ("error" as const),
        progress: 0,
        error: isValid ? undefined : maxSize && f.size > maxSize ? "File too large" : "Unsupported type",
      };
    });
    setFiles((prev) => [...additions, ...prev]);

    // Simulate upload progress
    additions
      .filter((f) => f.status === "uploading")
      .forEach((file) => simulate(file.id));
  }, [maxSize, acceptTypes, simulate]);

  const removeFile = React.useCallback((id: string) => setFiles((prev) => prev.filter((f) => f.id !== id)), []);
  const retryFile = React.useCallback((id: string) => {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, status: "uploading" as const, progress: 0, error: undefined } : f)));
    simulate(id);
  }, [simulate]);
  const clearAll = React.useCallback(() => setFiles([]), []);

  const completedCount = files.filter((f) => f.status === "success").length;
  const uploadingCount = files.filter((f) => f.status === "uploading").length;
  const totalSize = files.reduce((s, f) => s + f.size, 0);

  return {
    files, setFiles, addFiles, removeFile, retryFile, clearAll,
    completedCount, uploadingCount, totalSize,
  };
}

/* ------------------------------------------------------------------ */
/*  FileUpload                                                          */
/* ------------------------------------------------------------------ */

type Tracked = { item: UploadFile; file: File };

function FileUploadGrid({ files, onRemove, onRetry }: FileUploadListProps) {
  return (
    <div role="list" aria-label="Files" className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {files.map((f) => {
        const Icon = getFileIcon(f.type);
        return (
          <div key={f.id} role="listitem" className={cn("space-y-2 rounded-xl border bg-card p-2", f.status === "error" && "border-destructive")}>
            <div className={cn("flex aspect-video items-center justify-center overflow-hidden rounded-lg", getFileColor(f.type))}>
              {f.previewUrl ? <img src={f.previewUrl} alt="" className="size-full object-cover" /> : <Icon className="size-7" aria-hidden="true" />}
            </div>
            <div className="flex items-start gap-1">
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium" title={f.name}>{f.name}</div>
                <div className={cn("truncate text-xs", f.status === "error" ? "text-red-600 dark:text-red-400" : "text-muted-foreground")}>
                  {f.status === "error" ? f.error || "Upload failed" : f.status === "uploading" ? `${Math.round(f.progress)}%` : formatFileSize(f.size)}
                </div>
              </div>
              {f.status === "error" && onRetry && <button type="button" aria-label={`Retry ${f.name}`} className="rounded p-1 text-muted-foreground hover:bg-accent" onClick={() => onRetry(f.id)}><RotateCcw className="size-3.5" aria-hidden="true" /></button>}
              {onRemove && <button type="button" aria-label={`Remove ${f.name}`} className="rounded p-1 text-muted-foreground hover:bg-accent" onClick={() => onRemove(f.id)}><X className="size-3.5" aria-hidden="true" /></button>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** FileUpload: a drop zone with type, size and count checks, a file list, and real uploads through `onUpload`. */
export const FileUpload = React.forwardRef<HTMLDivElement, FileUploadProps>(
  (
    {
      files, accept, maxSize, maxFiles, multiple = true, disabled, label, description, formats, viewMode = "list",
      onUpload, onFilesAdd, onFilesChange, onFilesReject, onFileRemove, onFileRetry, onClear, className,
      id, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid,
    },
    ref,
  ) => {
    const baseId = React.useId();
    const counter = React.useRef(0);
    const [tracked, setTracked] = React.useState<Tracked[]>([]);
    const list = React.useRef<Tracked[]>([]); // the latest list, for callbacks that outlive a render
    const uploads = React.useRef(new Map<string, AbortController>());
    const [rejected, setRejected] = React.useState<FileRejection[]>([]);
    const [message, setMessage] = React.useState("");
    const shown = files ?? tracked.map((t) => t.item);

    const update = (next: Tracked[]) => {
      list.current = next;
      setTracked(next);
    };
    const patch = (fileId: string, changes: Partial<UploadFile>) =>
      update(list.current.map((t) => (t.item.id === fileId ? { ...t, item: { ...t.item, ...changes } } : t)));

    const release = (t: Tracked) => {
      uploads.current.get(t.item.id)?.abort();
      uploads.current.delete(t.item.id);
      if (t.item.previewUrl) URL.revokeObjectURL(t.item.previewUrl);
    };
    React.useEffect(
      () => () => {
        list.current.forEach(release);
        list.current = [];
      },
      // eslint-disable-next-line react-hooks/exhaustive-deps
      [],
    );

    const send = async ({ item, file }: Tracked) => {
      if (!onUpload) return;
      const controller = new AbortController();
      uploads.current.set(item.id, controller);
      patch(item.id, { status: "uploading", progress: 0, error: undefined });
      const live = () => uploads.current.get(item.id) === controller;
      try {
        await onUpload(file, {
          signal: controller.signal,
          onProgress: (p) => { if (live()) patch(item.id, { progress: Math.min(100, Math.max(0, p)) }); },
        });
        if (live()) patch(item.id, { status: "success", progress: 100 });
      } catch (e) {
        if (live()) patch(item.id, { status: "error", error: e instanceof Error && e.message ? e.message : "Upload failed" });
      } finally {
        if (live()) uploads.current.delete(item.id);
      }
    };

    const add = (incoming: File[]) => {
      const accepted: File[] = [];
      const refused: FileRejection[] = [];
      const room = !multiple ? 1 : maxFiles === undefined ? Infinity : Math.max(0, maxFiles - shown.length);
      for (const file of incoming) {
        if (!matchesAccept(file, accept)) refused.push({ file, reason: "type", message: `${file.name}: this file type is not accepted` });
        else if (maxSize !== undefined && file.size > maxSize) refused.push({ file, reason: "size", message: `${file.name}: larger than ${formatFileSize(maxSize)}` });
        else if (accepted.length >= room) refused.push({ file, reason: "count", message: `${file.name}: the limit is ${multiple ? maxFiles : 1} ${(multiple ? maxFiles : 1) === 1 ? "file" : "files"}` });
        else accepted.push(file);
      }
      setRejected(refused);
      if (refused.length) onFilesReject?.(refused);
      setMessage(accepted.length ? `${accepted.length} ${accepted.length === 1 ? "file" : "files"} added` : "");
      if (!accepted.length) return;
      onFilesAdd?.(accepted);
      if (files) return; // the parent keeps the list

      const added = accepted.map<Tracked>((file) => ({
        file,
        item: {
          id: `${baseId}-${counter.current++}`, name: file.name, size: file.size, type: file.type || "application/octet-stream", status: "pending", progress: 0,
          previewUrl: viewMode === "grid" && /^image\//.test(file.type) ? URL.createObjectURL(file) : undefined,
        },
      }));
      if (!multiple) list.current.forEach(release); // a single upload replaces the last one
      update(multiple ? [...list.current, ...added] : added);
      onFilesChange?.(list.current.map((t) => t.file));
      added.forEach(send);
    };

    const remove = (fileId: string) => {
      onFileRemove?.(fileId);
      if (files) return;
      const gone = list.current.find((t) => t.item.id === fileId);
      if (!gone) return;
      release(gone);
      update(list.current.filter((t) => t !== gone));
      setMessage(`${gone.item.name} removed`);
      onFilesChange?.(list.current.map((t) => t.file));
    };
    const retry = (fileId: string) => {
      onFileRetry?.(fileId);
      const again = files ? undefined : list.current.find((t) => t.item.id === fileId);
      if (again) void send(again);
    };
    const clear = () => {
      onClear?.();
      setRejected([]);
      if (files) return;
      list.current.forEach(release);
      update([]);
      setMessage("All files removed");
      onFilesChange?.([]);
    };

    const limits = [maxSize !== undefined && `Up to ${formatFileSize(maxSize)} each`, multiple && maxFiles !== undefined && `${maxFiles} ${maxFiles === 1 ? "file" : "files"} at most`].filter(Boolean).join(", ");
    const List = viewMode === "grid" ? FileUploadGrid : FileUploadList;
    return (
      <div ref={ref} data-slot="file-upload" className={cn("w-full space-y-3", className)}>
        <FileUploadDropzone
          id={id}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          aria-invalid={invalid}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          label={label ?? (multiple ? undefined : "Drag & drop a file here, or click to browse")}
          description={description ?? (limits || undefined)}
          formats={formats}
          onFilesAdd={add}
        />
        {rejected.length > 0 && (
          <div role="alert">
            <ul className="space-y-1 text-sm text-red-600 dark:text-red-400">
              {rejected.map((r, i) => <li key={i} className="flex items-center gap-1.5"><AlertCircle className="size-4 shrink-0" aria-hidden="true" />{r.message}</li>)}
            </ul>
          </div>
        )}
        {shown.length > 0 && <List files={shown} onRemove={disabled ? undefined : remove} onRetry={disabled || (files && !onFileRetry) ? undefined : retry} />}
        {shown.length > 1 && !disabled && (!files || onClear) && (
          <button type="button" className="rounded text-sm text-muted-foreground underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50" onClick={clear}>Remove all files</button>
        )}
        <span role="status" className="sr-only">{message}</span>
      </div>
    );
  },
);
FileUpload.displayName = "FileUpload";

