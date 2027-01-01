"use client";

import * as React from "react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "./utils";
import { Avatar, AvatarFallback } from "./avatar";
import { Badge } from "./badge";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "./context-menu";
import {
  DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "./dropdown-menu";
import { Input } from "./input";
import {
  ArrowUp, ArrowDown, ArrowUpDown, MoreVertical, Pin, PinOff,
  PanelLeftClose, PanelRightClose, EyeOff, Check, X, ChevronRight,
  Search, RefreshCcw, Plus, Sigma, ChevronLeft, ChevronsLeft, ChevronsRight, Columns3, ListFilter
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */

export type SortDirection = "asc" | "desc" | null;
export type PinDirection = "left" | "right" | null;
export type FilterOperator =
  | "contains" | "equals" | "notEquals"
  | "startsWith" | "endsWith"
  | "gt" | "lt" | "gte" | "lte"
  | "empty" | "notEmpty";
export type Density = "compact" | "default" | "comfortable";

/** Column definition for the DataTable */
export interface DataTableColumnDef<T = any> {
  /** Unique key matching a property of the data object */
  key: string;
  /** Display label for the column header */
  label: string;
  /** Default width in pixels */
  width?: number;
  /** Minimum width in pixels */
  minWidth?: number;
  /** Cell type for built-in renderers */
  type?: "text" | "number" | "currency" | "date" | "badge" | "status" | "avatar" | "bar" | "rating";
  /** Whether inline editing is enabled */
  editable?: boolean;
  /** Whether this column can be pinned */
  pinnable?: boolean;
  /** For custom grids. `DataTable` does not group rows. */
  groupable?: boolean;
  /** Aggregation function for footer row */
  aggregation?: "sum" | "avg" | "count" | "min" | "max";
  /** Custom cell renderer */
  renderCell?: (value: any, row: T, index: number) => React.ReactNode;
  /** Custom header renderer */
  renderHeader?: (column: DataTableColumnDef<T>) => React.ReactNode;
  /** Whether the column is visible by default */
  visible?: boolean;
  /** Custom className for cells */
  className?: string;
}

export interface SortItem {
  column: string;
  direction: SortDirection;
}

export interface ColumnFilter {
  column: string;
  operator: FilterOperator;
  value: string;
}

export interface DataTableProps<T extends Record<string, any> = Record<string, any>> {
  /** Data array */
  data: T[];
  /** Column definitions */
  columns: DataTableColumnDef<T>[];
  /** Unique key accessor */
  getRowId?: (row: T) => string;
  /** Density / row height */
  density?: Density;
  /** Shift-click a header to sort by more than one column */
  enableMultiSort?: boolean;
  /** Enable column resizing */
  enableColumnResize?: boolean;
  /** Enable column pinning */
  enableColumnPinning?: boolean;
  /** Enable floating per-column filters */
  enableFloatingFilters?: boolean;
  /** Enable advanced filter builder */
  enableAdvancedFilters?: boolean;
  /** Enable inline cell editing */
  enableInlineEdit?: boolean;
  /** Enable row expansion / master-detail */
  enableMasterDetail?: boolean;
  /** Right-click or long-press a row for copy, select and details */
  enableContextMenu?: boolean;
  /** Enable heatmap mode for numeric columns */
  enableHeatmap?: boolean;
  /** Enable aggregation footer */
  enableAggregationFooter?: boolean;
  /** Enable row selection */
  enableRowSelection?: boolean;
  /** Page size options */
  pageSizeOptions?: number[];
  /** Default page size */
  pageSize?: number;
  /** Custom detail panel renderer */
  renderDetailPanel?: (row: T) => React.ReactNode;
  /** Row class name */
  rowClassName?: string | ((row: T, index: number) => string);
  /** Called with the new array after an inline edit. Editing is off without it, because the table never changes `data` itself. */
  onDataChange?: (data: T[]) => void;
  /** Callback when selection changes */
  onSelectionChange?: (selectedIds: Set<string>) => void;
  /** Show the search box above the table */
  enableSearch?: boolean;
  /** Show the menu that hides and shows columns */
  enableColumnVisibility?: boolean;
  /** Placeholder and accessible name of the search box */
  searchPlaceholder?: string;
  /** Accessible name of the table */
  "aria-label"?: string;
  /** Additional className */
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Filter operators                                                    */
/* ------------------------------------------------------------------ */

export const FILTER_OPERATORS: { value: FilterOperator; label: string }[] = [
  { value: "contains", label: "Contains" },
  { value: "equals", label: "Equals" },
  { value: "notEquals", label: "Not Equals" },
  { value: "startsWith", label: "Starts With" },
  { value: "endsWith", label: "Ends With" },
  { value: "gt", label: ">" },
  { value: "lt", label: "<" },
  { value: "gte", label: ">=" },
  { value: "lte", label: "<=" },
  { value: "empty", label: "Empty" },
  { value: "notEmpty", label: "Not Empty" },
];

/** Empty cells read as "", not as the words "null" or "undefined". */
const cellText = (val: unknown): string => (val === null || val === undefined ? "" : String(val));

export function applyFilter(val: any, filter: ColumnFilter): boolean {
  const v = cellText(val).toLowerCase();
  const fv = filter.value.toLowerCase();
  const nv = v === "" ? NaN : Number(val);
  const nfv = Number(filter.value);
  switch (filter.operator) {
    case "contains": return v.includes(fv);
    case "equals": return v === fv;
    case "notEquals": return v !== fv;
    case "startsWith": return v.startsWith(fv);
    case "endsWith": return v.endsWith(fv);
    case "gt": return nv > nfv;
    case "lt": return nv < nfv;
    case "gte": return nv >= nfv;
    case "lte": return nv <= nfv;
    case "empty": return v === "";
    case "notEmpty": return v !== "";
    default: return true;
  }
}

/* ------------------------------------------------------------------ */
/*  Utility: density → padding                                          */
/* ------------------------------------------------------------------ */

const densityPadding: Record<Density, string> = {
  compact: "py-1",
  default: "py-2.5",
  comfortable: "py-3.5",
};

const densityText: Record<Density, string> = {
  compact: "text-[10px]",
  default: "text-[11px]",
  comfortable: "text-[12px]",
};

/* ------------------------------------------------------------------ */
/*  Utility: heatmap                                                    */
/* ------------------------------------------------------------------ */

export function heatmapColor(value: number, min: number, max: number): string {
  const p = (value - min) / (max - min || 1);
  if (p >= 0.8) return "bg-emerald-500/10";
  if (p >= 0.6) return "bg-green-500/8";
  if (p >= 0.4) return "bg-yellow-500/8";
  if (p >= 0.2) return "bg-orange-500/8";
  return "bg-red-500/10";
}

/* ------------------------------------------------------------------ */
/*  Utility: format helpers                                             */
/* ------------------------------------------------------------------ */

export function formatCurrency(n: number): string {
  return "$" + n.toLocaleString();
}

export function formatCompactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

export function formatShortDate(d: string): string {
  // A bare YYYY-MM-DD parses as UTC midnight, which is the day before in the Americas.
  return new Date(/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00` : d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "2-digit",
  });
}

/* ------------------------------------------------------------------ */
/*  Sub-component: DataTableHeaderMenu                                  */
/* ------------------------------------------------------------------ */

export interface DataTableHeaderMenuProps {
  label: string;
  pinnable?: boolean;
  pinDirection: PinDirection;
  sortDirection: SortDirection;
  onSort: (dir: SortDirection) => void;
  onPin: (dir: PinDirection) => void;
  onHide: () => void;
  onClose: () => void;
}

export function DataTableHeaderMenu({
  label, pinnable, pinDirection, sortDirection,
  onSort, onPin, onHide, onClose,
}: DataTableHeaderMenuProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -4, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -4, scale: 0.95 }}
      transition={{ duration: 0.12 }}
      className="absolute right-0 top-full mt-1 w-48 bg-card border border-border rounded-xl shadow-2xl py-1 z-30"
      onClick={(e) => e.stopPropagation()}
    >
      <button type="button" onClick={() => { onSort("asc"); onClose(); }}
        className={cn("flex items-center gap-2 w-full px-3 py-1.5 text-[11px] hover:bg-accent/50 cursor-pointer", sortDirection === "asc" && "text-primary")}>
        <ArrowUp className="w-3 h-3" />Sort Ascending
        {sortDirection === "asc" && <Check className="w-3 h-3 ml-auto" />}
      </button>
      <button type="button" onClick={() => { onSort("desc"); onClose(); }}
        className={cn("flex items-center gap-2 w-full px-3 py-1.5 text-[11px] hover:bg-accent/50 cursor-pointer", sortDirection === "desc" && "text-primary")}>
        <ArrowDown className="w-3 h-3" />Sort Descending
        {sortDirection === "desc" && <Check className="w-3 h-3 ml-auto" />}
      </button>
      {sortDirection && (
        <button type="button" onClick={() => { onSort(null); onClose(); }}
          className="flex items-center gap-2 w-full px-3 py-1.5 text-[11px] hover:bg-accent/50 text-muted-foreground cursor-pointer">
          <X className="w-3 h-3" />Clear Sort
        </button>
      )}
      <div className="h-px bg-border mx-2 my-0.5" />
      {pinnable && (
        <>
          <button type="button" onClick={() => { onPin(pinDirection === "left" ? null : "left"); onClose(); }}
            className={cn("flex items-center gap-2 w-full px-3 py-1.5 text-[11px] hover:bg-accent/50 cursor-pointer", pinDirection === "left" && "text-primary")}>
            <PanelLeftClose className="w-3 h-3" />Pin Left
          </button>
          <button type="button" onClick={() => { onPin(pinDirection === "right" ? null : "right"); onClose(); }}
            className={cn("flex items-center gap-2 w-full px-3 py-1.5 text-[11px] hover:bg-accent/50 cursor-pointer", pinDirection === "right" && "text-primary")}>
            <PanelRightClose className="w-3 h-3" />Pin Right
          </button>
          {pinDirection && (
            <button type="button" onClick={() => { onPin(null); onClose(); }}
              className="flex items-center gap-2 w-full px-3 py-1.5 text-[11px] hover:bg-accent/50 text-muted-foreground cursor-pointer">
              <PinOff className="w-3 h-3" />Unpin
            </button>
          )}
          <div className="h-px bg-border mx-2 my-0.5" />
        </>
      )}
      <button type="button" onClick={() => { onHide(); onClose(); }}
        className="flex items-center gap-2 w-full px-3 py-1.5 text-[11px] hover:bg-accent/50 text-muted-foreground cursor-pointer">
        <EyeOff className="w-3 h-3" />Hide Column
      </button>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-component: DataTableInlineEditor                                */
/* ------------------------------------------------------------------ */

export interface DataTableInlineEditorProps {
  value: string;
  type?: string;
  onSave: (value: string) => void;
  onCancel: () => void;
  "aria-label"?: string;
}

export function DataTableInlineEditor({ value, type, onSave, onCancel, "aria-label": ariaLabel = "Edit value" }: DataTableInlineEditorProps) {
  const [v, setV] = React.useState(value);
  const ref = React.useRef<HTMLInputElement>(null);
  const done = React.useRef(false); // closing the editor also blurs it, which must not save a second time or after Escape
  const finish = (action: () => void) => {
    if (done.current) return;
    done.current = true;
    action();
  };
  React.useEffect(() => { ref.current?.focus(); ref.current?.select(); }, []);
  return (
    <input
      ref={ref}
      value={v}
      onChange={(e) => setV(e.target.value)}
      onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); finish(() => onSave(v)); } if (e.key === "Escape") { e.stopPropagation(); finish(onCancel); } }}
      onBlur={() => finish(() => onSave(v))}
      aria-label={ariaLabel}
      className="w-full bg-primary/5 border border-primary/30 rounded px-1.5 py-0.5 text-[12px] outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
      type={type === "date" ? "date" : type && ["currency", "number", "bar", "rating"].includes(type) ? "number" : "text"}
      step="any"
    />
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-component: DataTableMiniBar                                     */
/* ------------------------------------------------------------------ */

export interface DataTableMiniBarProps {
  value: number;
  max?: number;
  color?: string;
  className?: string;
}

export function DataTableMiniBar({ value, max = 100, color = "bg-primary", className }: DataTableMiniBarProps) {
  return (
    <div className={cn("flex items-center gap-2 w-full", className)}>
      <div className="flex-1 h-1.5 bg-muted/50 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min((value / max) * 100, 100)}%` }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={cn("h-full rounded-full", color)}
        />
      </div>
      <span className="text-[10px] tabular-nums text-muted-foreground w-8 text-right" style={{ fontWeight: 600 }}>
        {value}{max === 100 ? "%" : ""}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-component: DataTableRatingStars                                 */
/* ------------------------------------------------------------------ */

export interface DataTableRatingStarsProps {
  value: number;
  max?: number;
  className?: string;
}

export function DataTableRatingStars({ value, max = 5, className }: DataTableRatingStarsProps) {
  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      {Array.from({ length: max }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={cn("w-3 h-3", i < Math.round(value) ? "fill-amber-400 text-amber-400" : "text-muted-foreground")}
          fill={i < Math.round(value) ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
      <span className="ml-1 text-[10px] text-muted-foreground tabular-nums">{value}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-component: DataTableFilterBuilder                               */
/* ------------------------------------------------------------------ */

export interface DataTableFilterBuilderProps {
  filters: ColumnFilter[];
  columns: { key: string; label: string }[];
  onChange: (filters: ColumnFilter[]) => void;
}

export function DataTableFilterBuilder({ filters, columns, onChange }: DataTableFilterBuilderProps) {
  const addRule = () => onChange([...filters, { column: columns[0]?.key || "", operator: "contains", value: "" }]);
  const clearAll = () => onChange([]);
  const updateFilter = (index: number, updates: Partial<ColumnFilter>) =>
    onChange(filters.map((f, i) => (i === index ? { ...f, ...updates } : f)));
  const removeFilter = (index: number) => onChange(filters.filter((_, i) => i !== index));

  return (
    <div className="px-4 py-3 rounded-xl bg-muted/20 border border-border/50 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[10px] text-muted-foreground uppercase tracking-wider" style={{ fontWeight: 600 }}>
          Filter Builder
        </span>
        <div className="flex gap-2">
          <button type="button" onClick={addRule} className="text-[10px] text-primary hover:underline flex items-center gap-1 cursor-pointer">
            <Plus className="w-3 h-3" />Add Rule
          </button>
          {filters.length > 0 && (
            <button type="button" onClick={clearAll} className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1 cursor-pointer">
              <RefreshCcw className="w-3 h-3" />Clear
            </button>
          )}
        </div>
      </div>
      {filters.map((f, i) => (
        <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 flex-wrap">
          {i > 0 && <span className="text-[10px] text-muted-foreground px-2 py-0.5 rounded bg-muted" style={{ fontWeight: 600 }}>AND</span>}
          <select aria-label={`Filter ${i + 1} column`} value={f.column} onChange={(e) => updateFilter(i, { column: e.target.value })}
            className="h-7 px-2 rounded-md border border-border bg-card text-[10px] cursor-pointer">
            {columns.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
          </select>
          <select aria-label={`Filter ${i + 1} condition`} value={f.operator} onChange={(e) => updateFilter(i, { operator: e.target.value as FilterOperator })}
            className="h-7 px-2 rounded-md border border-border bg-card text-[10px] cursor-pointer">
            {FILTER_OPERATORS.map((op) => <option key={op.value} value={op.value}>{op.label}</option>)}
          </select>
          {f.operator !== "empty" && f.operator !== "notEmpty" && (
            <input aria-label={`Filter ${i + 1} value`} value={f.value} onChange={(e) => updateFilter(i, { value: e.target.value })}
              placeholder="Value..." className="h-7 px-2 rounded-md border border-border bg-card text-[10px] w-32" />
          )}
          <button type="button" onClick={() => removeFilter(i)} className="p-1 rounded hover:bg-accent/50 cursor-pointer" aria-label={`Remove filter ${i + 1}`}>
            <X className="w-3 h-3 text-muted-foreground" />
          </button>
        </motion.div>
      ))}
      {filters.length === 0 && (
        <p className="text-[11px] text-muted-foreground py-2">
          No filters applied. Click &quot;Add Rule&quot; to build a filter chain.
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-component: DataTableEmptyState                                  */
/* ------------------------------------------------------------------ */

export interface DataTableEmptyStateProps {
  onReset?: () => void;
  className?: string;
}

export function DataTableEmptyState({ onReset, className }: DataTableEmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center gap-3 py-16", className)}>
      <div className="w-12 h-12 rounded-2xl bg-muted/30 flex items-center justify-center">
        <Search className="w-6 h-6 text-muted-foreground" />
      </div>
      <p className="text-[13px]" style={{ fontWeight: 600 }}>No results found</p>
      <p className="text-[11px] text-muted-foreground">Try adjusting your search or filters</p>
      {onReset && (
        <button type="button" onClick={onReset}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-[11px] hover:bg-accent/50 transition-colors cursor-pointer mt-2">
          <RefreshCcw className="w-3 h-3" />Reset All
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-component: DataTableAggregationFooter                           */
/* ------------------------------------------------------------------ */

export interface DataTableAggregationFooterProps {
  columns: DataTableColumnDef[];
  data: Record<string, any>[];
  visibleColumns: string[];
  density?: Density;
  /** Cells before the first data column, such as a checkbox column */
  leadingCells?: number;
  /** Cells after the last data column */
  trailingCells?: number;
  className?: string;
}

export function DataTableAggregationFooter({
  columns, data, visibleColumns, density = "default", leadingCells = 1, trailingCells = 1, className,
}: DataTableAggregationFooterProps) {
  const py = densityPadding[density];
  const ts = densityText[density];
  const aggs: Record<string, string> = {};

  columns.forEach((col) => {
    if (!col.aggregation || !visibleColumns.includes(col.key)) return;
    const values = data.map((r) => (cellText(r[col.key]) === "" ? NaN : Number(r[col.key]))).filter((v) => !isNaN(v));
    if (!values.length) return;
    const sum = Number(values.reduce((a, b) => a + b, 0).toFixed(6)); // hides 0.1 + 0.2 noise
    switch (col.aggregation) {
      case "sum":
        aggs[col.key] = col.type === "currency" ? formatCurrency(sum) : String(sum);
        break;
      case "avg":
        aggs[col.key] = col.type === "currency"
          ? formatCurrency(Math.round(sum / values.length))
          : (sum / values.length).toFixed(1);
        break;
      case "count":
        aggs[col.key] = String(values.length);
        break;
      case "min":
        aggs[col.key] = col.type === "currency" ? formatCurrency(Math.min(...values)) : String(Math.min(...values));
        break;
      case "max":
        aggs[col.key] = col.type === "currency" ? formatCurrency(Math.max(...values)) : String(Math.max(...values));
        break;
    }
  });

  if (Object.keys(aggs).length === 0) return null;

  return (
    <tfoot className={className}>
      <tr className="bg-muted/30 border-t-2 border-border">
        {Array.from({ length: leadingCells }, (_, i) => (
          <td key={`lead-${i}`} className={cn("px-1.5", py)}>
            {i === 0 && <Sigma className="w-3 h-3 text-muted-foreground" aria-hidden="true" />}
          </td>
        ))}
        {columns
          .filter((c) => visibleColumns.includes(c.key))
          .map((c) => (
            <td key={c.key} className={cn("px-3", py, c.type && NUMERIC.has(c.type) && "text-right")}>
              {aggs[c.key] ? (
                <div>
                  <span className="text-[9px] text-muted-foreground uppercase tracking-wider">{c.aggregation}</span>
                  <span className={cn("block text-primary", ts)} style={{ fontWeight: 700 }}>{aggs[c.key]}</span>
                </div>
              ) : null}
            </td>
          ))}
        {Array.from({ length: trailingCells }, (_, i) => <td key={`trail-${i}`} className={cn("px-2", py)} />)}
      </tr>
    </tfoot>
  );
}

/* ------------------------------------------------------------------ */
/*  Hooks                                                               */
/* ------------------------------------------------------------------ */

/** Hook for multi-column sorting */
export function useDataTableSort(initialSorts: SortItem[] = []) {
  const [sorts, setSorts] = React.useState<SortItem[]>(initialSorts);

  const toggleSort = React.useCallback((column: string) => {
    setSorts((prev) => {
      const existing = prev.find((s) => s.column === column);
      if (!existing) return [{ column, direction: "asc" as SortDirection }];
      if (existing.direction === "asc")
        return prev.map((s) => (s.column === column ? { ...s, direction: "desc" as SortDirection } : s));
      return prev.filter((s) => s.column !== column);
    });
  }, []);

  const setSort = React.useCallback((column: string, direction: SortDirection) => {
    setSorts((prev) => {
      if (direction === null) return prev.filter((s) => s.column !== column);
      const existing = prev.find((s) => s.column === column);
      if (existing) return prev.map((s) => (s.column === column ? { ...s, direction } : s));
      return [...prev, { column, direction }];
    });
  }, []);

  const clearSorts = React.useCallback(() => setSorts([]), []);

  const sortData = React.useCallback(
    <T extends Record<string, any>>(data: T[]): T[] => {
      const sorted = [...data];
      sorted.sort((a, b) => {
        for (const s of sorts) {
          if (!s.direction) continue;
          const av = a[s.column];
          const bv = b[s.column];
          const at = cellText(av);
          const bt = cellText(bv);
          if (!at || !bt) {
            if (at === bt) continue;
            return at ? -1 : 1; // empty cells go last in either direction
          }
          const cmp = typeof av === "number" && typeof bv === "number"
            ? av - bv
            : av instanceof Date && bv instanceof Date
              ? av.getTime() - bv.getTime()
              : at.localeCompare(bt, undefined, { numeric: true });
          if (cmp !== 0) return s.direction === "asc" ? cmp : -cmp;
        }
        return 0;
      });
      return sorted;
    },
    [sorts]
  );

  return { sorts, toggleSort, setSort, clearSorts, sortData };
}

/** Hook for data filtering with column filters and floating filters */
export function useDataTableFilter<T extends Record<string, any>>(data: T[]) {
  const [search, setSearch] = React.useState("");
  const [columnFilters, setColumnFilters] = React.useState<ColumnFilter[]>([]);
  const [floatingFilters, setFloatingFilters] = React.useState<Record<string, string>>({});

  const filteredData = React.useMemo(() => {
    let result = data;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((row) =>
        Object.values(row).some((v) => cellText(v).toLowerCase().includes(q))
      );
    }
    columnFilters.forEach((f) => {
      if (f.value || f.operator === "empty" || f.operator === "notEmpty") {
        result = result.filter((row) => applyFilter(row[f.column], f));
      }
    });
    Object.entries(floatingFilters).forEach(([col, val]) => {
      if (val) {
        result = result.filter((row) =>
          cellText(row[col]).toLowerCase().includes(val.toLowerCase())
        );
      }
    });
    return result;
  }, [data, search, columnFilters, floatingFilters]);

  const activeFilterCount =
    columnFilters.filter((f) => f.value || f.operator === "empty" || f.operator === "notEmpty").length +
    Object.values(floatingFilters).filter(Boolean).length;

  const clearAll = React.useCallback(() => {
    setSearch("");
    setColumnFilters([]);
    setFloatingFilters({});
  }, []);

  return {
    search, setSearch,
    columnFilters, setColumnFilters,
    floatingFilters, setFloatingFilters,
    filteredData,
    activeFilterCount,
    clearAll,
  };
}

/** Hook for pagination */
export function useDataTablePagination(totalItems: number, defaultPageSize = 10) {
  const [storedPage, setPage] = React.useState(0);
  const [pageSize, setPageSize] = React.useState(defaultPageSize);

  const totalPages = Math.ceil(totalItems / pageSize);
  const page = Math.max(0, Math.min(storedPage, totalPages - 1)); // the list may have shrunk since
  const startIndex = page * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);

  const goToPage = React.useCallback((p: number) => setPage(Math.max(0, Math.min(p, totalPages - 1))), [totalPages]);
  const nextPage = React.useCallback(() => setPage((p) => Math.max(0, Math.min(p + 1, totalPages - 1))), [totalPages]);
  const prevPage = React.useCallback(() => setPage((p) => Math.max(0, Math.min(p, totalPages - 1) - 1)), [totalPages]);
  const firstPage = React.useCallback(() => setPage(0), []);
  const lastPage = React.useCallback(() => setPage(Math.max(0, totalPages - 1)), [totalPages]);

  const changePageSize = React.useCallback((size: number) => {
    setPageSize(size);
    setPage(0);
  }, []);

  const paginate = React.useCallback(
    <T,>(data: T[]): T[] => data.slice(startIndex, endIndex),
    [startIndex, endIndex]
  );

  return {
    page, setPage, pageSize, totalPages,
    startIndex, endIndex,
    goToPage, nextPage, prevPage, firstPage, lastPage,
    changePageSize, paginate,
  };
}

/** Hook for row selection */
export function useDataTableSelection() {
  const [selected, setSelected] = React.useState<Set<string>>(new Set());

  const toggle = React.useCallback((id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }, []);

  const toggleAll = React.useCallback((ids: string[]) => {
    setSelected((prev) =>
      prev.size === ids.length && ids.every((id) => prev.has(id))
        ? new Set()
        : new Set(ids)
    );
  }, []);

  const clear = React.useCallback(() => setSelected(new Set()), []);
  const isSelected = React.useCallback((id: string) => selected.has(id), [selected]);

  return { selected, setSelected, toggle, toggleAll, clear, isSelected, count: selected.size };
}

/** Hook for column visibility */
export function useDataTableColumns(columns: DataTableColumnDef[]) {
  const [visibleKeys, setVisibleKeys] = React.useState<Set<string>>(
    new Set(columns.filter((c) => c.visible !== false).map((c) => c.key))
  );
  const [columnWidths, setColumnWidths] = React.useState<Record<string, number>>(
    Object.fromEntries(columns.map((c) => [c.key, c.width || 120]))
  );
  const [pins, setPins] = React.useState<Record<string, PinDirection>>({});

  // Columns added after the first render start visible, like the first ones did.
  const known = React.useRef(new Set(columns.map((c) => c.key)));
  React.useEffect(() => {
    const added = columns.filter((c) => !known.current.has(c.key));
    if (!added.length) return;
    added.forEach((c) => known.current.add(c.key));
    setVisibleKeys((prev) => new Set([...prev, ...added.filter((c) => c.visible !== false).map((c) => c.key)]));
  }, [columns]);

  const visibleColumns = React.useMemo(
    () => columns.filter((c) => visibleKeys.has(c.key)),
    [columns, visibleKeys]
  );

  const toggleColumn = React.useCallback((key: string) => {
    setVisibleKeys((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });
  }, []);

  const showAll = React.useCallback(() => setVisibleKeys(new Set(columns.map((c) => c.key))), [columns]);

  const resizeColumn = React.useCallback((key: string, width: number) => {
    const col = columns.find((c) => c.key === key);
    setColumnWidths((prev) => ({ ...prev, [key]: Math.max(col?.minWidth || 60, width) }));
  }, [columns]);

  const pinColumn = React.useCallback((key: string, dir: PinDirection) => {
    setPins((prev) => ({ ...prev, [key]: dir }));
  }, []);

  const pinnedLeft = React.useMemo(() => visibleColumns.filter((c) => pins[c.key] === "left"), [visibleColumns, pins]);
  const pinnedRight = React.useMemo(() => visibleColumns.filter((c) => pins[c.key] === "right"), [visibleColumns, pins]);
  const unpinned = React.useMemo(() => visibleColumns.filter((c) => !pins[c.key]), [visibleColumns, pins]);

  return {
    visibleKeys, visibleColumns, columnWidths, pins,
    pinnedLeft, pinnedRight, unpinned,
    toggleColumn, showAll, resizeColumn, pinColumn,
    setVisibleKeys,
  };
}

/* ------------------------------------------------------------------ */
/*  DataTable                                                           */
/* ------------------------------------------------------------------ */

const TABLE_TEXT: Record<Density, string> = { compact: "text-xs", default: "text-sm", comfortable: "text-sm" };
const NUMERIC = new Set(["number", "currency"]);
const UTILITY_WIDTH = 44;

const toDateInput = (d: Date) => `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function displayText(value: unknown, type?: DataTableColumnDef["type"]): string {
  const text = value instanceof Date ? toDateInput(value) : cellText(value);
  if (!text) return "";
  if (type === "currency" && Number.isFinite(Number(value))) return formatCurrency(Number(value));
  if (type === "number" && Number.isFinite(Number(value))) return Number(value).toLocaleString();
  if (type === "date") {
    const shown = formatShortDate(text);
    return shown === "Invalid Date" ? text : shown;
  }
  return text;
}

function renderValue(value: unknown, type?: DataTableColumnDef["type"]): React.ReactNode {
  const text = displayText(value, type);
  if (!text) return <span className="text-muted-foreground" aria-label="Empty">–</span>;
  switch (type) {
    case "badge": return <Badge variant="soft">{text}</Badge>;
    case "status": return <Badge variant="muted">{text}</Badge>;
    case "bar": return <DataTableMiniBar value={Number(value)} />;
    case "rating": return <DataTableRatingStars value={Number(value)} />;
    case "avatar":
      return (
        <span className="flex min-w-0 items-center gap-2">
          <Avatar size="xs" aria-hidden="true"><AvatarFallback>{text.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}</AvatarFallback></Avatar>
          <span className="truncate">{text}</span>
        </span>
      );
    default: return text;
  }
}

/** Turns the editor's text back into the kind of value the column held. Returns undefined when it cannot. */
function parseEdit(text: string, previous: unknown, type?: DataTableColumnDef["type"]): unknown {
  if (type && ["number", "currency", "bar", "rating"].includes(type)) {
    if (text.trim() === "") return null;
    const n = Number(text);
    return Number.isFinite(n) ? n : undefined;
  }
  if (type === "date") {
    if (!text) return null;
    return previous instanceof Date ? new Date(`${text}T00:00:00`) : text;
  }
  return text;
}

type IconAction = { label: string; icon: React.ReactNode; onClick: () => void; disabled: boolean };

function DataTableInner<T extends Record<string, any>>(
  {
    data, columns, getRowId, density = "default", enableMultiSort = false, enableColumnResize = false, enableColumnPinning = false,
    enableFloatingFilters = false, enableAdvancedFilters = false, enableInlineEdit = false, enableMasterDetail = false, enableContextMenu = false,
    enableHeatmap = false, enableAggregationFooter = false, enableRowSelection = false, pageSizeOptions = [10, 25, 50, 100], pageSize: initialPageSize = 10,
    renderDetailPanel, rowClassName, onDataChange, onSelectionChange, enableSearch = true, enableColumnVisibility = true,
    searchPlaceholder = "Search…", "aria-label": ariaLabel = "Data", className,
  }: DataTableProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const baseId = React.useId();
  const { sorts, setSort, clearSorts, sortData } = useDataTableSort();
  const filter = useDataTableFilter(data);
  const cols = useDataTableColumns(columns as DataTableColumnDef[]);
  const { selected, setSelected, toggle: toggleRow } = useDataTableSelection();
  const [expanded, setExpanded] = React.useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = React.useState(false);
  const [editing, setEditing] = React.useState<{ id: string; key: string } | null>(null);
  const rootRef = React.useRef<HTMLDivElement | null>(null);

  // Ids come from the original order, so sorting and filtering never move a selection to another row.
  const ids = React.useMemo(() => {
    const map = new Map<T, string>();
    data.forEach((row, i) => map.set(row, getRowId ? getRowId(row) : cellText(row.id) || String(i)));
    return map;
  }, [data, getRowId]);
  const idOf = (row: T) => ids.get(row) ?? "";

  const sorted = React.useMemo(() => sortData(filter.filteredData), [filter.filteredData, sortData]);
  const pager = useDataTablePagination(sorted.length, initialPageSize);
  const rows = pager.paginate(sorted);
  const pageIds = rows.map(idOf);

  const { firstPage } = pager;
  React.useEffect(() => { firstPage(); }, [filter.search, filter.columnFilters, filter.floatingFilters, firstPage]);

  // Forget selected rows that are no longer in the data.
  React.useEffect(() => {
    const live = new Set(ids.values());
    setSelected((prev) => ([...prev].every((id) => live.has(id)) ? prev : new Set([...prev].filter((id) => live.has(id)))));
  }, [ids, setSelected]);

  const reportedSelection = React.useRef(selected);
  React.useEffect(() => {
    if (reportedSelection.current === selected) return;
    reportedSelection.current = selected;
    onSelectionChange?.(selected);
  }, [selected, onSelectionChange]);

  // Closing an editor with the keyboard puts focus back on the cell it came from.
  const returnFocusTo = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (editing || !returnFocusTo.current) return;
    const target = returnFocusTo.current;
    returnFocusTo.current = null;
    Array.from(rootRef.current?.querySelectorAll<HTMLElement>("[data-edit-cell]") ?? []).find((el) => el.dataset.editCell === target)?.focus();
  }, [editing]);

  const ordered = [...cols.pinnedLeft, ...cols.unpinned, ...cols.pinnedRight];
  const widthOf = (c: DataTableColumnDef) => cols.columnWidths[c.key] ?? c.width ?? 120;
  const details = enableMasterDetail && renderDetailPanel;
  const leading = (details ? 1 : 0) + (enableRowSelection ? 1 : 0);
  const totalWidth = leading * UTILITY_WIDTH + ordered.reduce((n, c) => n + widthOf(c), 0);
  const hasLeftPins = cols.pinnedLeft.length > 0;

  const pinStyle = (c: DataTableColumnDef): React.CSSProperties | undefined => {
    const l = cols.pinnedLeft.indexOf(c);
    if (l >= 0) return { position: "sticky", zIndex: 1, left: leading * UTILITY_WIDTH + cols.pinnedLeft.slice(0, l).reduce((n, x) => n + widthOf(x), 0) };
    const r = cols.pinnedRight.indexOf(c);
    if (r >= 0) return { position: "sticky", zIndex: 1, right: cols.pinnedRight.slice(r + 1).reduce((n, x) => n + widthOf(x), 0) };
    return undefined;
  };
  const utilityStyle = (i: number): React.CSSProperties | undefined => (hasLeftPins ? { position: "sticky", zIndex: 1, left: i * UTILITY_WIDTH } : undefined);

  const heat = React.useMemo(() => {
    const out: Record<string, [number, number]> = {};
    if (!enableHeatmap) return out;
    for (const c of columns) {
      if (!c.type || !NUMERIC.has(c.type)) continue;
      const values = filter.filteredData.map((r) => (cellText(r[c.key]) === "" ? NaN : Number(r[c.key]))).filter(Number.isFinite);
      if (values.length) out[c.key] = [values.reduce((a, b) => Math.min(a, b)), values.reduce((a, b) => Math.max(a, b))];
    }
    return out;
  }, [enableHeatmap, columns, filter.filteredData]);

  const directionOf = (key: string) => sorts.find((s) => s.column === key)?.direction ?? null;
  const cycleSort = (key: string, add: boolean) => {
    const now = directionOf(key);
    const next: SortDirection = now === null ? "asc" : now === "asc" ? "desc" : null;
    if (!(enableMultiSort && add)) clearSorts();
    setSort(key, next);
  };

  const save = (row: T, column: DataTableColumnDef, text: string) => {
    setEditing(null);
    const value = parseEdit(text, row[column.key], column.type);
    if (value === undefined) return;
    const before = row[column.key];
    const same = before instanceof Date && value instanceof Date ? toDateInput(before) === toDateInput(value) : cellText(before) === cellText(value);
    if (!same) onDataChange?.(data.map((r) => (r === row ? { ...r, [column.key]: value } : r)));
  };

  const pageSelected = pageIds.filter((id) => selected.has(id)).length;
  const togglePage = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      const all = pageIds.every((id) => prev.has(id));
      pageIds.forEach((id) => (all ? next.delete(id) : next.add(id)));
      return next;
    });
  const toggleDetails = (id: string) =>
    setExpanded((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const pad = densityPadding[density];
  const canEdit = (c: DataTableColumnDef) => Boolean(enableInlineEdit && c.editable && onDataChange);

  const renderCell = (row: T, id: string, c: DataTableColumnDef, index: number) => {
    const value = row[c.key];
    if (editing?.id === id && editing.key === c.key) {
      return (
        <DataTableInlineEditor
          aria-label={`Edit ${c.label}`}
          type={c.type}
          value={value instanceof Date ? toDateInput(value) : c.type === "date" ? cellText(value).slice(0, 10) : cellText(value)}
          onSave={(text) => save(row, c, text)}
          onCancel={() => setEditing(null)}
        />
      );
    }
    const content = c.renderCell ? c.renderCell(value, row, index) : renderValue(value, c.type);
    const range = heat[c.key];
    const shown = range && cellText(value) !== "" ? <span className={cn("-mx-1.5 rounded px-1.5 py-0.5", heatmapColor(Number(value), range[0], range[1]))}>{content}</span> : content;
    if (!canEdit(c)) return shown;
    return (
      <button
        type="button"
        data-edit-cell={`${id}:${c.key}`}
        aria-label={`Edit ${c.label}: ${displayText(value, c.type) || "empty"}`}
        className={cn("-mx-1 w-full cursor-text truncate rounded px-1 [font-size:inherit] font-normal outline-none hover:ring-1 hover:ring-border focus-visible:ring-2 focus-visible:ring-ring", c.type && NUMERIC.has(c.type) ? "text-right" : "text-left")}
        onClick={() => setEditing({ id, key: c.key })}
      >
        {shown}
      </button>
    );
  };

  const pageButtons: IconAction[] = [
    { label: "First page", icon: <ChevronsLeft />, onClick: pager.firstPage, disabled: pager.page === 0 },
    { label: "Previous page", icon: <ChevronLeft />, onClick: pager.prevPage, disabled: pager.page === 0 },
    { label: "Next page", icon: <ChevronRight />, onClick: pager.nextPage, disabled: pager.page >= pager.totalPages - 1 },
    { label: "Last page", icon: <ChevronsRight />, onClick: pager.lastPage, disabled: pager.page >= pager.totalPages - 1 },
  ];
  const sizes = [...new Set([...pageSizeOptions, initialPageSize])].sort((a, b) => a - b);

  return (
    <div
      ref={(node) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      data-slot="data-table"
      className={cn("w-full space-y-3", className)}
    >
      {(enableSearch || enableAdvancedFilters || enableColumnVisibility) && (
        <div className="flex flex-wrap items-center gap-2">
          {enableSearch && <Input type="search" aria-label={searchPlaceholder.replace(/…$/, "")} placeholder={searchPlaceholder} value={filter.search} onChange={(e) => filter.setSearch(e.target.value)} className="w-full sm:w-64" />}
          {enableRowSelection && selected.size > 0 && (
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              {`${selected.size} selected`}
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelected(new Set())}>Clear selection</Button>
            </span>
          )}
          <span className="ml-auto flex gap-2">
            {enableAdvancedFilters && (
              <Button type="button" variant="outline" size="sm" aria-expanded={showFilters} aria-controls={`${baseId}-filters`} onClick={() => setShowFilters((s) => !s)}>
                <ListFilter aria-hidden="true" />
                {filter.columnFilters.length ? `Filters (${filter.columnFilters.length})` : "Filters"}
              </Button>
            )}
            {enableColumnVisibility && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="outline" size="sm"><Columns3 aria-hidden="true" />Columns</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>Show columns</DropdownMenuLabel>
                  {columns.map((c) => (
                    <DropdownMenuCheckboxItem
                      key={c.key}
                      checked={cols.visibleKeys.has(c.key)}
                      disabled={cols.visibleKeys.has(c.key) && ordered.length === 1}
                      onCheckedChange={() => cols.toggleColumn(c.key)}
                      onSelect={(e) => e.preventDefault()}
                    >
                      {c.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </span>
        </div>
      )}
      {enableAdvancedFilters && (
        <div id={`${baseId}-filters`} hidden={!showFilters}>
          <DataTableFilterBuilder filters={filter.columnFilters} columns={columns} onChange={filter.setColumnFilters} />
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border bg-card text-card-foreground" role="region" aria-label={`${ariaLabel}, scrollable`} tabIndex={0}>
        <table aria-label={ariaLabel} className={cn("table-fixed border-collapse", TABLE_TEXT[density])} style={{ width: `max(100%, ${totalWidth}px)` }}>
          <colgroup>
            {Array.from({ length: leading }, (_, i) => <col key={i} style={{ width: UTILITY_WIDTH }} />)}
            {ordered.map((c) => <col key={c.key} style={{ width: widthOf(c) }} />)}
          </colgroup>
          <thead>
            <tr className="border-b bg-muted">
              {details && <th scope="col" className="bg-inherit p-2" style={utilityStyle(0)}><span className="sr-only">Details</span></th>}
              {enableRowSelection && (
                <th scope="col" className="bg-inherit p-2 text-left" style={utilityStyle(details ? 1 : 0)}>
                  <Checkbox
                    aria-label="Select all rows on this page"
                    checked={pageSelected === 0 ? false : pageSelected === pageIds.length ? true : "indeterminate"}
                    disabled={!pageIds.length}
                    onCheckedChange={togglePage}
                  />
                </th>
              )}
              {ordered.map((c) => {
                const dir = directionOf(c.key);
                const order = sorts.findIndex((s) => s.column === c.key);
                const canPin = enableColumnPinning && c.pinnable !== false;
                const pin = cols.pins[c.key] ?? null;
                return (
                  <th
                    key={c.key}
                    scope="col"
                    aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"}
                    className="relative bg-inherit px-3 py-2 text-left font-medium"
                    style={pinStyle(c)}
                  >
                    <span className={cn("flex items-center gap-1", c.type && NUMERIC.has(c.type) && "justify-end")}>
                      <button type="button" className="flex min-w-0 items-center gap-1 rounded [font-size:inherit] outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring" onClick={(e) => cycleSort(c.key, e.shiftKey)}>
                        <span className="truncate">{c.renderHeader ? c.renderHeader(c) : c.label}</span>
                        {dir === "asc" ? <ArrowUp className="size-3.5 shrink-0" aria-hidden="true" /> : dir === "desc" ? <ArrowDown className="size-3.5 shrink-0" aria-hidden="true" /> : <ArrowUpDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />}
                        {sorts.length > 1 && order >= 0 && <span className="text-xs text-muted-foreground"><span className="sr-only">sort priority </span>{order + 1}</span>}
                      </button>
                      {canPin && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button type="button" aria-label={`${c.label} column options`} className={cn("inline-flex size-6 shrink-0 items-center justify-center rounded text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring", !(c.type && NUMERIC.has(c.type)) && "ml-auto")}>
                              {pin ? <Pin className="size-3.5" aria-hidden="true" /> : <MoreVertical className="size-3.5" aria-hidden="true" />}
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {pin !== "left" && <DropdownMenuItem onSelect={() => cols.pinColumn(c.key, "left")}><PanelLeftClose aria-hidden="true" />Pin left</DropdownMenuItem>}
                            {pin !== "right" && <DropdownMenuItem onSelect={() => cols.pinColumn(c.key, "right")}><PanelRightClose aria-hidden="true" />Pin right</DropdownMenuItem>}
                            {pin && <DropdownMenuItem onSelect={() => cols.pinColumn(c.key, null)}><PinOff aria-hidden="true" />Unpin</DropdownMenuItem>}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem disabled={ordered.length === 1} onSelect={() => cols.toggleColumn(c.key)}><EyeOff aria-hidden="true" />Hide column</DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </span>
                    {enableColumnResize && (
                      <span
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={`Resize ${c.label}`}
                        aria-valuenow={widthOf(c)}
                        aria-valuemin={c.minWidth ?? 60}
                        tabIndex={0}
                        className="absolute inset-y-0 right-0 w-1.5 cursor-col-resize touch-none outline-none hover:bg-primary/40 focus-visible:bg-primary"
                        onKeyDown={(e) => {
                          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
                          e.preventDefault();
                          cols.resizeColumn(c.key, widthOf(c) + (e.key === "ArrowRight" ? 16 : -16));
                        }}
                        onPointerDown={(e) => {
                          e.preventDefault();
                          const handle = e.currentTarget;
                          const startX = e.clientX;
                          const startWidth = handle.parentElement?.offsetWidth ?? widthOf(c);
                          handle.setPointerCapture(e.pointerId);
                          const move = (ev: PointerEvent) => cols.resizeColumn(c.key, Math.round(startWidth + ev.clientX - startX));
                          const stop = () => {
                            handle.removeEventListener("pointermove", move);
                            handle.removeEventListener("pointerup", stop);
                            handle.removeEventListener("pointercancel", stop);
                          };
                          handle.addEventListener("pointermove", move);
                          handle.addEventListener("pointerup", stop);
                          handle.addEventListener("pointercancel", stop);
                        }}
                      />
                    )}
                  </th>
                );
              })}
            </tr>
            {enableFloatingFilters && (
              <tr className="border-b bg-card">
                {Array.from({ length: leading }, (_, i) => <td key={i} className="bg-inherit" style={utilityStyle(i)} />)}
                {ordered.map((c) => (
                  <td key={c.key} className="bg-inherit px-2 py-1.5" style={pinStyle(c)}>
                    <Input size="sm" aria-label={`Filter ${c.label}`} placeholder="Filter" value={filter.floatingFilters[c.key] ?? ""} onChange={(e) => filter.setFloatingFilters((prev) => ({ ...prev, [c.key]: e.target.value }))} />
                  </td>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const id = idOf(row);
              const index = pager.startIndex + i;
              const open = Boolean(details && expanded.has(id));
              const isSelected = selected.has(id);
              const tr = (
                <tr
                  data-state={isSelected ? "selected" : undefined}
                  className={cn("border-b bg-card last:border-b-0 hover:bg-muted data-[state=selected]:bg-accent", typeof rowClassName === "function" ? rowClassName(row, index) : rowClassName)}
                >
                  {details && (
                    <td className="bg-inherit px-2" style={utilityStyle(0)}>
                      <button type="button" aria-expanded={open} aria-controls={open ? `${baseId}-detail-${i}` : undefined} aria-label={`Details for row ${index + 1}`} className="inline-flex size-7 items-center justify-center rounded outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring" onClick={() => toggleDetails(id)}>
                        <ChevronRight className={cn("size-4 motion-safe:transition-transform", open && "rotate-90")} aria-hidden="true" />
                      </button>
                    </td>
                  )}
                  {enableRowSelection && (
                    <td className="bg-inherit px-2" style={utilityStyle(details ? 1 : 0)}>
                      <Checkbox aria-label={`Select row ${index + 1}`} checked={isSelected} onCheckedChange={() => toggleRow(id)} />
                    </td>
                  )}
                  {ordered.map((c) => (
                    <td
                      key={c.key}
                      className={cn("truncate bg-inherit px-3", pad, c.type && NUMERIC.has(c.type) && "text-right tabular-nums", c.className)}
                      style={pinStyle(c)}
                      onKeyDownCapture={(e) => { if (editing && (e.key === "Enter" || e.key === "Escape")) returnFocusTo.current = `${id}:${c.key}`; }}
                    >
                      {renderCell(row, id, c, index)}
                    </td>
                  ))}
                </tr>
              );
              return (
                <React.Fragment key={id}>
                  {enableContextMenu ? (
                    <ContextMenu>
                      <ContextMenuTrigger asChild>{tr}</ContextMenuTrigger>
                      <ContextMenuContent>
                        <ContextMenuItem onSelect={() => { navigator.clipboard?.writeText(ordered.map((c) => displayText(row[c.key], c.type)).join("\t")).catch(() => {}); }}>Copy row</ContextMenuItem>
                        {enableRowSelection && <ContextMenuItem onSelect={() => toggleRow(id)}>{isSelected ? "Deselect row" : "Select row"}</ContextMenuItem>}
                        {details && <ContextMenuItem onSelect={() => toggleDetails(id)}>{open ? "Hide details" : "Show details"}</ContextMenuItem>}
                      </ContextMenuContent>
                    </ContextMenu>
                  ) : tr}
                  {open && renderDetailPanel && (
                    <tr id={`${baseId}-detail-${i}`} className="border-b bg-muted/40">
                      <td colSpan={leading + ordered.length} className="p-4">{renderDetailPanel(row)}</td>
                    </tr>
                  )}
                </React.Fragment>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={leading + ordered.length}>
                  <DataTableEmptyState onReset={filter.search || filter.activeFilterCount ? filter.clearAll : undefined} className="py-10" />
                </td>
              </tr>
            )}
          </tbody>
          {enableAggregationFooter && rows.length > 0 && (
            <DataTableAggregationFooter columns={ordered} data={filter.filteredData} visibleColumns={ordered.map((c) => c.key)} density={density} leadingCells={leading} trailingCells={0} />
          )}
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span role="status">{sorted.length ? `${pager.startIndex + 1}–${pager.endIndex} of ${sorted.length}` : "0 rows"}</span>
        <span className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm font-normal">
            Rows per page
            <select value={pager.pageSize} onChange={(e) => pager.changePageSize(Number(e.target.value))} className="h-8 rounded-md border bg-card px-2 text-sm text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
              {sizes.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </label>
          {pageButtons.map((b) => (
            <Button key={b.label} type="button" variant="outline" size="icon-sm" aria-label={b.label} disabled={b.disabled} onClick={b.onClick}>{b.icon}</Button>
          ))}
        </span>
      </div>
    </div>
  );
}

/** DataTable: searchable, sortable, paginated data, with opt-in selection, filters, pinning, resizing, editing, details and totals. For static markup use Table. */
export const DataTable = React.forwardRef(DataTableInner) as unknown as (<T extends Record<string, any>>(
  props: DataTableProps<T> & React.RefAttributes<HTMLDivElement>,
) => React.ReactElement | null) & { displayName?: string };
DataTable.displayName = "DataTable";

/* ------------------------------------------------------------------ */
/*  Exports                                                             */
/* ------------------------------------------------------------------ */

export {
  densityPadding as DATA_TABLE_DENSITY_PADDING,
  densityText as DATA_TABLE_DENSITY_TEXT,
};
