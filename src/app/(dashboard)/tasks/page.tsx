"use client";

import { useMemo, useCallback } from "react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { parseExcelFile, exportToExcel, generateId } from "@/utils/excel";
import { DataTable } from "@/components/shared/DataTable";
import { StatsCards } from "@/components/shared/StatsCards";
import { TableSkeleton } from "@/components/shared/LoadingSkeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckSquare, ListTodo, Clock, CircleCheck, AlertTriangle } from "lucide-react";
import type { Task, ColumnDef, StatCard } from "@/types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const CHART_COLORS = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
];

const columns: ColumnDef<Task>[] = [
  { key: "title", label: "Title", type: "text", sortable: true },
  { key: "assignee", label: "Assignee", type: "text", sortable: true },
  { key: "status", label: "Status", type: "select", sortable: true, filterable: true, options: ["To Do", "In Progress", "Completed", "Cancelled"] },
  { key: "priority", label: "Priority", type: "select", sortable: true, filterable: true, options: ["Low", "Medium", "High", "Critical"] },
  { key: "dueDate", label: "Due Date", type: "date", sortable: true },
  { key: "description", label: "Description", type: "text" },
];

export default function TasksPage() {
  const [tasks, setTasks, isLoaded] = useLocalStorage<Task[]>("tasks", []);

  const handleAdd = useCallback(
    (values: Partial<Task>) => {
      const newTask: Task = { id: generateId(), ...values } as Task;
      setTasks((prev) => [...prev, newTask]);
      toast.success("Task added successfully");
    },
    [setTasks]
  );

  const handleEdit = useCallback(
    (updated: Task) => {
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      toast.success("Task updated successfully");
    },
    [setTasks]
  );

  const handleDelete = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      toast.success("Task deleted");
    },
    [setTasks]
  );

  const handleImport = useCallback(
    async (file: File) => {
      try {
        const data = await parseExcelFile(file);
        const imported: Task[] = data.map((row) => ({
          id: (row.id as string) || generateId(),
          title: String(row.title ?? row.Title ?? ""),
          assignee: String(row.assignee ?? row.Assignee ?? ""),
          status: (row.status ?? row.Status ?? "To Do") as Task["status"],
          priority: (row.priority ?? row.Priority ?? "Medium") as Task["priority"],
          dueDate: String(row.dueDate ?? row.DueDate ?? row["Due Date"] ?? ""),
          description: String(row.description ?? row.Description ?? ""),
        }));
        setTasks(imported);
        toast.success(`Imported ${imported.length} tasks`);
      } catch {
        toast.error("Failed to import file");
      }
    },
    [setTasks]
  );

  const handleExport = useCallback(() => {
    if (tasks.length === 0) {
      toast.error("No data to export");
      return;
    }
    const data = tasks.map(({ id, ...rest }) => rest);
    exportToExcel(data as unknown as Record<string, unknown>[], "tasks");
    toast.success("Exported successfully");
  }, [tasks]);

  const stats: StatCard[] = useMemo(
    () => [
      { label: "Total Tasks", value: tasks.length, icon: CheckSquare, color: "primary" },
      {
        label: "To Do",
        value: tasks.filter((t) => t.status === "To Do").length,
        icon: ListTodo,
        color: "warning",
      },
      {
        label: "In Progress",
        value: tasks.filter((t) => t.status === "In Progress").length,
        icon: Clock,
        color: "primary",
      },
      {
        label: "Completed",
        value: tasks.filter((t) => t.status === "Completed").length,
        icon: CircleCheck,
        color: "success",
      },
    ],
    [tasks]
  );

  const priorityData = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach((t) => {
      counts[t.priority] = (counts[t.priority] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [tasks]);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach((t) => {
      counts[t.status] = (counts[t.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  if (!isLoaded) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Tasks</h1>
        <p className="text-muted-foreground">Track and manage team tasks</p>
      </div>

      <StatsCards stats={stats} />

      {tasks.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">By Priority</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={priorityData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)" }} />
                  <Bar dataKey="count" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Status Distribution</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={4} dataKey="value">
                    {statusData.map((_, idx) => (
                      <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      <DataTable
        data={tasks}
        columns={columns}
        onAdd={handleAdd}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onImport={handleImport}
        onExport={handleExport}
      />
    </div>
  );
}
