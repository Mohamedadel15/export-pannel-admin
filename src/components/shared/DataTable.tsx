"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  Plus,
  Upload,
  Download,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  MoreHorizontal,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useTableData } from "@/hooks/useTableData";
import { FormModal } from "./FormModal";
import { FileUploader } from "./FileUploader";
import { EmptyState } from "./EmptyState";
import type { ColumnDef } from "@/types";
import { cn } from "@/lib/utils";

// ─── Status badge colors ────────────────────────────────────
const statusColors: Record<string, string> = {
  Active: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  Inactive: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  "On Leave": "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  "To Do": "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  "In Progress": "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  Completed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  Cancelled: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  Pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Approved: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400",
  Rejected: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  Low: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
  Medium: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  High: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  Critical: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
};

// ─── Props ──────────────────────────────────────────────────
interface DataTableProps<T extends Record<string, unknown>> {
  data: T[];
  columns: ColumnDef<T>[];
  onAdd: (row: Partial<T>) => void;
  onEdit: (row: T) => void;
  onDelete: (id: string) => void;
  onImport: (file: File) => void;
  onExport: () => void;
}

export function DataTable<T extends Record<string, unknown> & { id: string }>({
  data,
  columns,
  onAdd,
  onEdit,
  onDelete,
  onImport,
  onExport,
}: DataTableProps<T>) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editItem, setEditItem] = useState<T | null>(null);
  const [showImporter, setShowImporter] = useState(false);

  const {
    paginatedData,
    totalCount,
    pageCount,
    search,
    sortKey,
    sortOrder,
    page,
    pageSize,
    filters,
    setSearch,
    toggleSort,
    setPage,
    setPageSize,
    setFilter,
  } = useTableData({ data, columns });

  const filterableColumns = columns.filter((c) => c.filterable && c.options);

  function renderCell(row: T, col: ColumnDef<T>) {
    const value = row[col.key];
    const str = String(value ?? "");

    // Render badges for status/select columns with known colors
    if (col.type === "select" && statusColors[str]) {
      return (
        <Badge variant="secondary" className={cn("font-medium", statusColors[str])}>
          {str}
        </Badge>
      );
    }

    // Format numbers
    if (col.type === "number" && typeof value === "number") {
      return value.toLocaleString();
    }

    return str;
  }

  function SortIcon({ colKey }: { colKey: string }) {
    if (sortKey !== colKey) return <ArrowUpDown className="w-3.5 h-3.5 ml-1 opacity-40" />;
    if (sortOrder === "asc") return <ArrowUp className="w-3.5 h-3.5 ml-1 text-primary" />;
    return <ArrowDown className="w-3.5 h-3.5 ml-1 text-primary" />;
  }

  if (data.length === 0) {
    return (
      <>
        <div className="flex gap-2 mb-4">
          <Button onClick={() => setShowAddModal(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Add New
          </Button>
          <Button variant="outline" onClick={() => setShowImporter(true)} className="gap-2">
            <Upload className="w-4 h-4" /> Import
          </Button>
        </div>
        <EmptyState
          actionLabel="Import Excel File"
          onAction={() => setShowImporter(true)}
        />
        <FormModal
          open={showAddModal}
          onClose={() => setShowAddModal(false)}
          onSubmit={onAdd}
          columns={columns}
        />
        <FileUploader
          open={showImporter}
          onClose={() => setShowImporter(false)}
          onUpload={onImport}
        />
      </>
    );
  }

  return (
    <>
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Column Filters */}
        {filterableColumns.map((col) => (
          <Select
            key={col.key}
            value={filters[col.key] ?? "all"}
            onValueChange={(v) => setFilter(col.key, v === "all" ? "" : (v ?? ""))}
          >
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder={col.label} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All {col.label}</SelectItem>
              {col.options?.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}

        <div className="flex gap-2 sm:ml-auto">
          <Button onClick={() => setShowAddModal(true)} className="gap-2">
            <Plus className="w-4 h-4" /> Add New
          </Button>
          <Button variant="outline" onClick={() => setShowImporter(true)} className="gap-2">
            <Upload className="w-4 h-4" /> Import
          </Button>
          <Button variant="outline" onClick={onExport} className="gap-2">
            <Download className="w-4 h-4" /> Export
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                {columns.map((col) => (
                  <TableHead key={col.key}>
                    {col.sortable !== false ? (
                      <button
                        onClick={() => toggleSort(col.key)}
                        className="flex items-center font-semibold hover:text-foreground transition-colors"
                      >
                        {col.label}
                        <SortIcon colKey={col.key} />
                      </button>
                    ) : (
                      <span className="font-semibold">{col.label}</span>
                    )}
                  </TableHead>
                ))}
                <TableHead className="w-12">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedData.map((row) => (
                <TableRow key={(row as T).id} className="group">
                  {columns.map((col) => (
                    <TableCell key={col.key}>{renderCell(row as T, col)}</TableCell>
                  ))}
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger className="h-8 w-8 inline-flex items-center justify-center rounded-md hover:bg-accent opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer outline-none">
                        <MoreHorizontal className="w-4 h-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => setEditItem(row as T)}
                          className="gap-2"
                        >
                          <Pencil className="w-4 h-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => onDelete((row as T).id)}
                          className="gap-2 text-destructive focus:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-muted/10">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>
              Showing {Math.min((page - 1) * pageSize + 1, totalCount)}-
              {Math.min(page * pageSize, totalCount)} of {totalCount}
            </span>
            <Select
              value={String(pageSize)}
              onValueChange={(v) => v && setPageSize(Number(v))}
            >
              <SelectTrigger className="h-8 w-[70px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[5, 10, 20, 50].map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            {Array.from({ length: Math.min(pageCount, 5) }, (_, i) => {
              let pageNum: number;
              if (pageCount <= 5) {
                pageNum = i + 1;
              } else if (page <= 3) {
                pageNum = i + 1;
              } else if (page >= pageCount - 2) {
                pageNum = pageCount - 4 + i;
              } else {
                pageNum = page - 2 + i;
              }
              return (
                <Button
                  key={pageNum}
                  variant={page === pageNum ? "default" : "ghost"}
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setPage(pageNum)}
                >
                  {pageNum}
                </Button>
              );
            })}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              disabled={page >= pageCount}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <FormModal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={onAdd}
        columns={columns}
      />
      {editItem && (
        <FormModal
          open={!!editItem}
          onClose={() => setEditItem(null)}
          onSubmit={(values) => {
            onEdit({ ...editItem, ...values });
            setEditItem(null);
          }}
          columns={columns}
          initialValues={editItem}
          title="Edit Entry"
        />
      )}
      <FileUploader
        open={showImporter}
        onClose={() => setShowImporter(false)}
        onUpload={onImport}
      />
    </>
  );
}
