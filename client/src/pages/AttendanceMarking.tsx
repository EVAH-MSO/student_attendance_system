import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { CheckCircle2, XCircle, Clock, LogOut } from "lucide-react";

export default function AttendanceMarking() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [selectedClass, setSelectedClass] = useState<number>(0);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance] = useState<Record<number, "present" | "absent" | "late">>({});

  if (user?.role !== "teacher" && user?.role !== "admin") {
    navigate("/");
    return null;
  }

  const { data: classes = [] } = trpc.classes.list.useQuery();
  const { data: students = [] } = trpc.students.list.useQuery();
  const markMutation = trpc.attendance.mark.useMutation();

  const classStudents = selectedClass ? students.filter((s: any) => s.classId === selectedClass) : [];

  const handleMark = async () => {
    try {
      const records = Object.entries(attendance).map(([studentId, status]) => ({
        studentId: Number(studentId),
        date: selectedDate,
        status,
      }));
      await markMutation.mutateAsync({ records });
      setAttendance({});
    } catch (error) {
      console.error("Error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
            <h1 className="text-2xl font-bold text-gray-900">Mark Attendance</h1>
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
          <h2 className="text-lg font-bold mb-4">Select Class and Date</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Class</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(Number(e.target.value))}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              >
                <option value={0}>Select Class</option>
                {classes.map((cls: any) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.className}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>
        </Card>

        {selectedClass && classStudents.length > 0 && (
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">Students - {classStudents.length}</h2>
            <div className="space-y-3 mb-6">
              {classStudents.map((student: any) => (
                <div key={student.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium">{student.firstName} {student.lastName}</p>
                    <p className="text-sm text-gray-600">Roll: {student.rollNo}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => setAttendance({ ...attendance, [student.id]: "present" })}
                      className={`${
                        attendance[student.id] === "present"
                          ? "bg-green-600 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4 mr-1" />
                      Present
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setAttendance({ ...attendance, [student.id]: "absent" })}
                      className={`${
                        attendance[student.id] === "absent"
                          ? "bg-red-600 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      <XCircle className="w-4 h-4 mr-1" />
                      Absent
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => setAttendance({ ...attendance, [student.id]: "late" })}
                      className={`${
                        attendance[student.id] === "late"
                          ? "bg-yellow-600 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      <Clock className="w-4 h-4 mr-1" />
                      Late
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <Button onClick={handleMark} className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12">
              Save Attendance
            </Button>
          </Card>
        )}

        {selectedClass && classStudents.length === 0 && (
          <Card className="p-6 text-center">
            <p className="text-gray-600">No students found in this class</p>
          </Card>
        )}
      </main>
    </div>
  );
}
