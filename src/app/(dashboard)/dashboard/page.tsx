"use client";

import { useMemo } from "react";
import { useLocalStorage } from "@/hooks/useLocalStorage";
import { StatsCards } from "@/components/shared/StatsCards";
import { TableSkeleton } from "@/components/shared/LoadingSkeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Users,
  CheckSquare,
  Calendar,
  TrendingUp,
  Activity,
  Clock,
} from "lucide-react";
import type { Employee, Task, Leave, StatCard } from "@/types";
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

export default function DashboardPage() {
  const [employees, , employeesLoaded] = useLocalStorage<Employee[]>("employees", []);
  const [tasks, , tasksLoaded] = useLocalStorage<Task[]>("tasks", []);
  const [leaves, , leavesLoaded] = useLocalStorage<Leave[]>("leaves", []);

  const isLoaded = employeesLoaded && tasksLoaded && leavesLoaded;

  const stats: StatCard[] = useMemo(
    () => [
      {
        label: "Total Employees",
        value: employees.length,
        icon: Users,
        color: "primary",
        trend: `${employees.filter((e) => e.status === "Active").length} active`,
      },
      {
        label: "Total Tasks",
        value: tasks.length,
        icon: CheckSquare,
        color: "success",
        trend: `${tasks.filter((t) => t.status === "In Progress").length} in progress`,
      },
      {
        label: "Leave Requests",
        value: leaves.length,
        icon: Calendar,
        color: "warning",
        trend: `${leaves.filter((l) => l.status === "Pending").length} pending`,
      },
      {
        label: "Completion Rate",
        value: tasks.length
          ? `${Math.round((tasks.filter((t) => t.status === "Completed").length / tasks.length) * 100)}%`
          : "N/A",
        icon: TrendingUp,
        color: "primary",
      },
    ],
    [employees, tasks, leaves]
  );

  const deptData = useMemo(() => {
    const counts: Record<string, number> = {};
    employees.forEach((e) => {
      counts[e.department] = (counts[e.department] || 0) + 1;
    });
    return Object.entries(counts).map(([name, count]) => ({ name, count }));
  }, [employees]);

  const taskStatusData = useMemo(() => {
    const counts: Record<string, number> = {};
    tasks.forEach((t) => {
      counts[t.status] = (counts[t.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [tasks]);

  const leaveStatusData = useMemo(() => {
    const counts: Record<string, number> = {};
    leaves.forEach((l) => {
      counts[l.status] = (counts[l.status] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [leaves]);

  const recentEmployees = employees.slice(-5).reverse();
  const recentTasks = tasks.slice(-5).reverse();

  if (!isLoaded) return <TableSkeleton />;

  const hasData = employees.length > 0 || tasks.length > 0 || leaves.length > 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here&apos;s an overview of your workspace.</p>
      </div>

      <StatsCards stats={stats} />

      {hasData ? (
        <>
          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {deptData.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Activity className="w-4 h-4 text-primary" />
                    Employees by Department
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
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
            )}

            {taskStatusData.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <CheckSquare className="w-4 h-4 text-primary" />
                    Task Status Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={taskStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {taskStatusData.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {leaveStatusData.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    Leave Status Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={leaveStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {leaveStatusData.map((_, idx) => (
                          <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Recent Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {recentEmployees.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Users className="w-4 h-4 text-primary" />
                    Recent Employees
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentEmployees.map((emp) => (
                    <div key={emp.id} className="flex items-center justify-between text-sm">
                      <div>
                        <p className="font-medium">{emp.name}</p>
                        <p className="text-muted-foreground text-xs">{emp.department} - {emp.position}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{emp.status}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {recentTasks.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-semibold flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    Recent Tasks
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {recentTasks.map((task) => (
                    <div key={task.id} className="flex items-center justify-between text-sm">
                      <div>
                        <p className="font-medium">{task.title}</p>
                        <p className="text-muted-foreground text-xs">{task.assignee}</p>
                      </div>
                      <span className="text-xs text-muted-foreground">{task.priority}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </>
      ) : (
        <Card className="p-12 text-center">
          <p className="text-muted-foreground">
            No data yet. Head to Employees, Tasks, or Leaves to import Excel files or add entries.
          </p>
        </Card>
      )}
    </div>
  );
}
