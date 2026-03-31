"use client";

import { useMemo, useCallback } from "react";
import { toast } from "sonner";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { parseExcelFile, exportToExcel, generateId } from "@/utils/excel";
import { DataTable } from "@/components/shared/DataTable";
import { StatsCards } from "@/components/shared/StatsCards";
import { TableSkeleton } from "@/components/shared/LoadingSkeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, UserCheck, UserX, Building2 } from "lucide-react";
import type { Employee, ColumnDef, StatCard } from "@/types";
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

const columns: ColumnDef<Employee>[] = [
  { key: "name", label: "Name", type: "text", sortable: true },
  { key: "email", label: "Email", type: "email", sortable: true },
  { key: "department", label: "Department", type: "text", sortable: true, filterable: true, options: ["Engineering", "Design", "Marketing", "Sales", "HR", "Finance"] },
  { key: "position", label: "Position", type: "text", sortable: true },
  { key: "status", label: "Status", type: "select", sortable: true, filterable: true, options: ["Active", "Inactive", "On Leave"] },
  { key: "joinDate", label: "Join Date", type: "date", sortable: true },
  { key: "salary", label: "Salary", type: "number", sortable: true },
];

export default function EmployeesPage() {
  const [employees, setEmployees, isLoaded] = useLocalStorage<Employee[]>("employees", []);

  const handleAdd = useCallback(
    (values: Partial<Employee>) => {
      const newEmployee: Employee = { id: generateId(), ...values } as Employee;
      setEmployees((prev) => [...prev, newEmployee]);
      toast.success("Employee added successfully");
    },
    [setEmployees]
  );

  const handleEdit = useCallback(
    (updated: Employee) => {
      setEmployees((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
      toast.success("Employee updated successfully");
    },
    [setEmployees]
  );

  const handleDelete = useCallback(
    (id: string) => {
      setEmployees((prev) => prev.filter((e) => e.id !== id));
      toast.success("Employee deleted");
    },
    [setEmployees]
  );

  const handleImport = useCallback(
    async (file: File) => {
      try {
        const data = await parseExcelFile(file);
        const imported: Employee[] = data.map((row) => ({
          id: (row.id as string) || generateId(),
          name: String(row.name ?? row.Name ?? ""),
          email: String(row.email ?? row.Email ?? ""),
          department: String(row.department ?? row.Department ?? ""),
          position: String(row.position ?? row.Position ?? ""),
          status: (row.status ?? row.Status ?? "Active") as Employee["status"],
          joinDate: String(row.joinDate ?? row.JoinDate ?? row["Join Date"] ?? ""),
          salary: Number(row.salary ?? row.Salary ?? 0),
        }));
        setEmployees(imported);
        toast.success(`Imported ${imported.length} employees`);
      } catch {
        toast.error("Failed to import file");
      }
    },
    [setEmployees]
  );

  const handleExport = useCallback(() => {
    if (employees.length === 0) {
      toast.error("No data to export");
      return;
    }
    const data = employees.map(({ id, ...rest }) => rest);
    exportToExcel(data as unknown as Record<string, unknown>[], "employees");
    toast.success("Exported successfully");
  }, [employees]);

  const stats: StatCard[] = useMemo(
    () => [
      { label: "Total Employees", value: employees.length, icon: Users, color: "primary" },
      {
        label: "Active",
        value: employees.filter((e) => e.status === "Active").length,
        icon: UserCheck,
        color: "success",
      },
      {
        label: "Inactive",
        value: employees.filter((e) => e.status === "Inactive").length,
        icon: UserX,
        color: "destructive",
      },
      {
        label: "Departments",
        value: new Set(employees.map((e) => e.department)).size,
        icon: Building2,
        color: "warning",
      },
    ],
    [employees]
  );

  const deptData = useMemo(() => {
    const counts: Record<string, number> = {};
    employees.forEach((e) => {
      counts[e.department] = (counts[e.department] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [employees]);

  const statusData = useMemo(() => {
    const counts: Record<string, number> = {};
    employees.forEach((e) => {
      counts[e.status] = (counts[e.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [employees]);

  if (!isLoaded) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Employees</h1>
        <p className="text-muted-foreground">Manage your employee records</p>
      </div>

      <StatsCards stats={stats} />

      {employees.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">By Department</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={deptData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="name" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "8px",
                      border: "1px solid var(--border)",
                      background: "var(--card)",
                    }}
                  />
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
        data={employees}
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
