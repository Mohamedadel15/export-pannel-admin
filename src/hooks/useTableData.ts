"use client";

import { useState, useMemo, useCallback } from "react";
import type { ColumnDef, SortOrder } from "@/types";

interface UseTableDataOptions<T> {
  data: T[];
  columns: ColumnDef<T>[];
  defaultPageSize?: number;
}

export function useTableData<T extends Record<string, unknown>>({
  data,
  columns,
  defaultPageSize = 10,
}: UseTableDataOptions<T>) {
  const [search, setSearch] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortOrder, setSortOrder] = useState<SortOrder>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const toggleSort = useCallback(
    (key: string) => {
      if (sortKey === key) {
        if (sortOrder === "asc") setSortOrder("desc");
        else if (sortOrder === "desc") {
          setSortKey(null);
          setSortOrder(null);
        }
      } else {
        setSortKey(key);
        setSortOrder("asc");
      }
      setPage(1);
    },
    [sortKey, sortOrder]
  );

  const setFilter = useCallback((key: string, value: string) => {
    setFilters((prev) => {
      if (!value) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: value };
    });
    setPage(1);
  }, []);

  const filteredData = useMemo(() => {
    let result = [...data];

    // Search across all text/email columns
    if (search) {
      const lower = search.toLowerCase();
      const searchableKeys = columns
        .filter((c) => c.type === "text" || c.type === "email" || c.type === "select")
        .map((c) => c.key);
      result = result.filter((row) =>
        searchableKeys.some((key) =>
          String(row[key] ?? "")
            .toLowerCase()
            .includes(lower)
        )
      );
    }

    // Column filters
    for (const [key, value] of Object.entries(filters)) {
      if (value) {
        result = result.filter(
          (row) => String(row[key] ?? "").toLowerCase() === value.toLowerCase()
        );
      }
    }

    // Sort
    if (sortKey && sortOrder) {
      result.sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        if (aVal == null && bVal == null) return 0;
        if (aVal == null) return 1;
        if (bVal == null) return -1;

        let comparison = 0;
        if (typeof aVal === "number" && typeof bVal === "number") {
          comparison = aVal - bVal;
        } else {
          comparison = String(aVal).localeCompare(String(bVal));
        }
        return sortOrder === "asc" ? comparison : -comparison;
      });
    }

    return result;
  }, [data, search, filters, sortKey, sortOrder, columns]);

  const totalCount = filteredData.length;
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, pageCount);

  const paginatedData = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, safePage, pageSize]);

  return {
    // Data
    paginatedData,
    filteredData,
    totalCount,
    pageCount,
    // State
    search,
    sortKey,
    sortOrder,
    page: safePage,
    pageSize,
    filters,
    // Actions
    setSearch,
    toggleSort,
    setPage,
    setPageSize: (size: number) => {
      setPageSize(size);
      setPage(1);
    },
    setFilter,
  };
}
