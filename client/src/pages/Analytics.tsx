import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { BarChart3, LogOut } from "lucide-react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function Analytics() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [selectedClass, setSelectedClass] = useState<number>(0);

  if (user?.role !== "teacher" && user?.role !== "admin") {
    navigate("/");
    return null;
  }

  const { data: classes = [] } = trpc.classes.list.useQuery();
  const { data: analytics = {} } = trpc.analytics.getClassStats.useQuery({
    classId: selectedClass,
  });

  const chartData = [
    { name: "Present", value: analytics.presentCount || 0, fill: "#10b981" },
    { name: "Absent", value: analytics.absentCount || 0, fill: "#ef4444" },
    { name: "Late", value: analytics.lateCount || 0, fill: "#f59e0b" },
  ];

  const trendData = [
    { date: "Mon", attendance: 85 },
    { date: "Tue", attendance: 88 },
    { date: "Wed", attendance: 82 },
    { date: "Thu", attendance: 90 },
    { date: "Fri", attendance: 87 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/teacher/dashboard")}
              className="text-gray-600"
            >
              Back
            </Button>
            <Button variant="ghost" onClick={() => logout()}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-bold mb-4">Select Class</h2>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(Number(e.target.value))}
            className="w-full md:w-64 px-4 py-2 border border-gray-300 rounded-lg"
          >
            <option value={0}>All Classes</option>
            {classes.map((cls: any) => (
              <option key={cls.id} value={cls.id}>
                {cls.className}
              </option>
            ))}
          </select>
        </Card>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <p className="text-gray-600 text-sm">Average Attendance</p>
            <p className="text-3xl font-bold text-gray-900">{analytics.averageAttendance || 0}%</p>
          </Card>
          <Card className="p-6 bg-green-50 border-green-200">
            <p className="text-gray-600 text-sm">Total Present</p>
            <p className="text-3xl font-bold text-green-600">{analytics.presentCount || 0}</p>
          </Card>
          <Card className="p-6 bg-red-50 border-red-200">
            <p className="text-gray-600 text-sm">Total Absent</p>
            <p className="text-3xl font-bold text-red-600">{analytics.absentCount || 0}</p>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4">Attendance Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6">
            <h3 className="text-lg font-bold mb-4">Weekly Attendance Trend</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="attendance" stroke="#3b82f6" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>
      </main>
    </div>
  );
}
