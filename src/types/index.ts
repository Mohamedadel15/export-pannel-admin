import { type LucideIcon } from "lucide-react";

// ─── Data Models ────────────────────────────────────────────

export interface Employee {
  [key: string]: unknown;
  id: string;
  name: string;
  email: string;
  department: string;
  position: string;
  status: "Active" | "Inactive" | "On Leave";
  joinDate: string;
  salary: number;
}

export interface Task {
  [key: string]: unknown;
  id: string;
  title: string;
  assignee: string;
  status: "To Do" | "In Progress" | "Completed" | "Cancelled";
  priority: "Low" | "Medium" | "High" | "Critical";
  dueDate: string;
  description: string;
}

export interface Leave {
  [key: string]: unknown;
  id: string;
  employeeName: string;
  leaveType: "Annual" | "Sick" | "Personal" | "Maternity" | "Unpaid";
  startDate: string;
  endDate: string;
  status: "Pending" | "Approved" | "Rejected";
  reason: string;
}

// ─── Generic Table Types ────────────────────────────────────

export type ColumnType = "text" | "email" | "number" | "date" | "select";

export interface ColumnDef<T> {
  key: keyof T & string;
  label: string;
  type: ColumnType;
  filterable?: boolean;
  sortable?: boolean;
  options?: string[];
}

export type SortOrder = "asc" | "desc" | null;

export interface TableState {
  search: string;
  sortKey: string | null;
  sortOrder: SortOrder;
  page: number;
  pageSize: number;
  filters: Record<string, string>;
}

// ─── Stats ──────────────────────────────────────────────────

export interface StatCard {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: "primary" | "success" | "warning" | "destructive";
  trend?: string;
}

// ─── Auth ───────────────────────────────────────────────────

export interface User {
  email: string;
  name: string;
  role: string;
  avatar?: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

// ─── Navigation ─────────────────────────────────────────────

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}
