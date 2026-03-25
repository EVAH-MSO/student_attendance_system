import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Users, LogOut, AlertCircle, TrendingUp } from "lucide-react";

export default function ParentPortal() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [selectedStudent, setSelectedStudent] = useState<number>(0);
  const [startDate, setStartDate] = useState(new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString().split("T")[0]);
  const [endDate, setEndDate] = useState(new Date().toISOString().split("T")[0]);

  if (!user) {
    navigate("/");
    return null;
  }

  const { data: children = [] } = trpc.parents.getChildren.useQuery();
  const { data: attendance = [] } = trpc.attendance.getHistory.useQuery({
    studentId: selectedStudent || children[0]?.id,
    startDate,
    endDate,
  });

  const stats = {
    present: attendance.filter((a: any) => a.status === "present").length,
    absent: attendance.filter((a: any) => a.status === "absent").length,
    late: attendance.filter((a: any) => a.status === "late").length,
    total: attendance.length,
    percentage: attendance.length > 0 ? Math.round(((attendance.filter((a: any) => a.status === "present").length) / attendance.length) * 100) : 0,
  };

  const isLowAttendance = stats.percentage < 75;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-pink-600" />
            <h1 className="text-2xl font-bold text-gray-900">Parent Portal</h1>
          </div>
          <Button variant="ghost" onClick={() => logout()}>
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <Card className="p-6 mb-6">
          <h2 className="text-lg font-bold mb-4">Select Student</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Child</label>
              <select
                value={selectedStudent || (children[0]?.id || 0)}
                onChange={(e) => setSelectedStudent(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                {children.map((child: any) => (
                  <option key={child.id} value={child.id}>
                    {child.firstName} {child.lastName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
        </Card>

        {isLowAttendance && (
          <Card className="p-4 mb-6 bg-red-50 border border-red-200">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <div>
                <p className="font-bold text-red-900">Attendance Alert</p>
                <p className="text-sm text-red-800">Your child's attendance is below 75%. Please ensure regular attendance.</p>
              </div>
            </div>
          </Card>
        )}

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <p className="text-gray-600 text-sm">Total Days</p>
            <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
          </Card>
          <Card className="p-6 bg-green-50 border-green-200">
            <p className="text-gray-600 text-sm">Present</p>
            <p className="text-3xl font-bold text-green-600">{stats.present}</p>
          </Card>
          <Card className="p-6 bg-red-50 border-red-200">
            <p className="text-gray-600 text-sm">Absent</p>
            <p className="text-3xl font-bold text-red-600">{stats.absent}</p>
          </Card>
          <Card className={`p-6 ${isLowAttendance ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'}`}>
            <p className="text-gray-600 text-sm">Attendance %</p>
            <p className={`text-3xl font-bold ${isLowAttendance ? 'text-red-600' : 'text-green-600'}`}>{stats.percentage}%</p>
          </Card>
        </div>

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="px-6 py-3 text-left text-sm font-semibold">Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Class</th>
                </tr>
              </thead>
              <tbody>
                {attendance.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-4 text-center text-gray-600">
                      No attendance records found
                    </td>
                  </tr>
                ) : (
                  attendance.map((record: any) => (
                    <tr key={record.id} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-4">{new Date(record.date).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            record.status === "present"
                              ? "bg-green-100 text-green-800"
                              : record.status === "absent"
                              ? "bg-red-100 text-red-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4">{record.className || "-"}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </main>
    </div>
  );
}
