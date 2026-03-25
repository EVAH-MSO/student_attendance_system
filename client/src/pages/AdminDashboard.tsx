import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { Users, BookOpen, BarChart3, LogOut } from "lucide-react";

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();

  if (user?.role !== "admin") {
    navigate("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-8 h-8 text-blue-600" />
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-gray-600">{user?.name}</span>
            <Button variant="ghost" onClick={() => logout()}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 flex gap-8">
          <button
            onClick={() => navigate("/admin/students")}
            className="py-4 px-2 border-b-2 border-blue-600 text-blue-600 font-medium"
          >
            Students
          </button>
          <button
            onClick={() => navigate("/admin/classes")}
            className="py-4 px-2 border-b-2 border-transparent text-gray-600 hover:text-gray-900"
          >
            Classes
          </button>
          <button
            onClick={() => navigate("/admin/teachers")}
            className="py-4 px-2 border-b-2 border-transparent text-gray-600 hover:text-gray-900"
          >
            Teachers
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <Users className="w-8 h-8 text-blue-600 mb-2" />
            <p className="text-gray-600 text-sm">Total Students</p>
            <p className="text-3xl font-bold text-gray-900">--</p>
          </Card>
          <Card className="p-6">
            <BookOpen className="w-8 h-8 text-green-600 mb-2" />
            <p className="text-gray-600 text-sm">Total Classes</p>
            <p className="text-3xl font-bold text-gray-900">--</p>
          </Card>
          <Card className="p-6">
            <Users className="w-8 h-8 text-purple-600 mb-2" />
            <p className="text-gray-600 text-sm">Total Teachers</p>
            <p className="text-3xl font-bold text-gray-900">--</p>
          </Card>
          <Card className="p-6">
            <BarChart3 className="w-8 h-8 text-orange-600 mb-2" />
            <p className="text-gray-600 text-sm">Avg Attendance</p>
            <p className="text-3xl font-bold text-gray-900">--%</p>
          </Card>
        </div>

        <Card className="p-6">
          <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
          <div className="grid md:grid-cols-3 gap-4">
            <Button
              onClick={() => navigate("/admin/students")}
              className="h-12 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Manage Students
            </Button>
            <Button
              onClick={() => navigate("/admin/classes")}
              className="h-12 bg-green-600 hover:bg-green-700 text-white"
            >
              Manage Classes
            </Button>
            <Button
              onClick={() => navigate("/admin/teachers")}
              className="h-12 bg-purple-600 hover:bg-purple-700 text-white"
            >
              Manage Teachers
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
