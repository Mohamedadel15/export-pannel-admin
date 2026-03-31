"use client";

import { useMemo, useCallback } from "react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { parseExcelFile, exportToExcel, generateId } from "@/utils/excel";
import { DataTable } from "@/components/shared/DataTable";
import { StatsCards } from "@/components/shared/StatsCards";
import { TableSkeleton } from "@/components/shared/LoadingSkeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, CheckCircle2, XCircle } from "lucide-react";
import type { Leave, ColumnDef, StatCard } from "@/types";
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

const columns: ColumnDef<Leave>[] = [
  { key: "employeeName", label: "Employee", type: "text", sortable: true },
  { key: "leaveType", label: "Leave Type", type: "select", sortable: true, filterable: true, options: ["Annual", "Sick", "Personal", "Maternity", "Unpaid"] },
  { key: "startDate", label: "Start Date", type: "date", sortable: true },
  { key: "endDate", label: "End Date", type: "date", sortable: true },
  { key: "status", label: "Status", type: "select", sortable: true, filterable: true, options: ["Pending", "Approved", "Rejected"] },
  { key: "reason", label: "Reason", type: "text" },
];

export default function LeavesPage() {
  const [leaves, setLeaves, isLoaded] = useLocalStorage<Leave[]>("leaves", []);

  const handleAdd = useCallback(
    (values: Partial<Leave>) => {
      const newLeave: Leave = { id: generateId(), ...values } as Leave;
      setLeaves((prev) => [...prev, newLeave]);
      toast.success("Leave request added");
    },
    [setLeaves]
  );

  const handleEdit = useCallback(
    (updated: Leave) => {
      setLeaves((prev) => prev.map((l) => (l.id === updated.id ? updated : l)));
      toast.success("Leave request updated");
    },
    [setLeaves]
  );

  const handleDelete = useCallback(
    (id: string) => {
      setLeaves((prev) => prev.filter((l) => l.id !== id));
      toast.success("Leave request deleted");
    },
    [setLeaves]
  );

  const handleImport = useCallback(
    async (file: File) => {
      try {
        const data = await parseExcelFile(file);
        const imported: Leave[] = data.map((row) => ({
          id: (row.id as string) || generateId(),
          employeeName: String(row.employeeName ?? row.EmployeeName ?? row["Employee Name"] ?? ""),
          leaveType: (row.leaveType ?? row.LeaveType ?? row["Leave Type"] ?? "Annual") as Leave["leaveType"],
          startDate: String(row.startDate ?? row.StartDate ?? row["Start Date"] ?? ""),
          endDate: String(row.endDate ?? row.EndDate ?? row["End Date"] ?? ""),
          status: (row.status ?? row.Status ?? "Pending") as Leave["status"],
          reason: String(row.reason ?? row.Reason ?? ""),
        }));
        setLeaves(imported);
        toast.success(`Imported ${imported.length} leave requests`);
      } catch {
        toast.error("Failed to import file");
      }
    },
    [setLeaves]
  );

  const handleExport = useCallback(() => {
    if (leaves.length === 0) {
      toast.error("No data to export");
      return;
    }
    const data = leaves.map(({ id, ...rest }) => rest);
    exportToExcel(data as unknown as Record<string, unknown>[], "leaves");
    toast.success("Exported successfully");
  }, [leaves]);

  const stats: StatCard[] = useMemo(
    () => [
      { label: "Total Requests", value: leaves.length, icon: Calendar, color: "primary" },
      {
        label: "Pending",
        value: leaves.filter((l) => l.status === "Pending").length,
        icon: Clock,
        color: "warning",
      },
      {
        label: "Approved",
        value: leaves.filter((l) => l.status === "Approved").length,
        icon: CheckCircle2,
        color: "success",
      },
      {
        label: "Rejected",
        value: leaves.filter((l) => l.status === "Rejected").length,
        icon: XCircle,
        color: "destructive",
      },
    ],
    [leaves]
  );

  const typeData = useMemo(() => {
    const counts: Record<string, number> = {};
    leaves.forEach((l) => {
      counts[l.leaveType] = (counts[l.leaveType] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [leaves]);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    leaves.forEach((l) => {
      counts[l.status] = (counts[l.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [leaves]);

  if (!isLoaded) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Leaves</h1>
        <p className="text-muted-foreground">Manage employee leave requests</p>
      </div>

      <StatsCards stats={stats} />

      {leaves.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">By Leave Type</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={typeData}>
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
        data={leaves}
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
