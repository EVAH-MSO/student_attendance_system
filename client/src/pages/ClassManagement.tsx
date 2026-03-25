import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { BookOpen, Plus, Trash2, Edit2, LogOut } from "lucide-react";

export default function ClassManagement() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    className: "",
    section: "",
    teacherId: 0,
    capacity: 0,
    description: "",
  });

  if (user?.role !== "admin") {
    navigate("/");
    return null;
  }

  const { data: classes = [], isLoading } = trpc.classes.list.useQuery();
  const { data: teachers = [] } = trpc.teachers.list.useQuery();
  const createMutation = trpc.classes.create.useMutation();
  const updateMutation = trpc.classes.update.useMutation();
  const deleteMutation = trpc.classes.delete.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateMutation.mutateAsync({ id: editingId, ...formData });
      } else {
        await createMutation.mutateAsync(formData);
      }
      setFormData({ className: "", section: "", teacherId: 0, capacity: 0, description: "" });
      setEditingId(null);
      setShowForm(false);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure?")) {
      await deleteMutation.mutateAsync({ id });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-green-600" />
            <h1 className="text-2xl font-bold text-gray-900">Class Management</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate("/admin/dashboard")}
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
        <div className="mb-6 flex justify-between items-center">
          <h2 className="text-xl font-bold">All Classes</h2>
          <Button
            onClick={() => {
              setShowForm(!showForm);
              setEditingId(null);
              setFormData({ className: "", section: "", teacherId: 0, capacity: 0, description: "" });
            }}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Class
          </Button>
        </div>

        {showForm && (
          <Card className="p-6 mb-6">
            <h3 className="text-lg font-bold mb-4">{editingId ? "Edit Class" : "Add New Class"}</h3>
            <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Class Name</label>
                <Input
                  value={formData.className}
                  onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                  placeholder="e.g., Class 10-A"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Section</label>
                <Input
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                  placeholder="e.g., A, B, C"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Teacher</label>
                <select
                  value={formData.teacherId}
                  onChange={(e) => setFormData({ ...formData, teacherId: Number(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                >
                  <option value={0}>Select Teacher</option>
                  {teachers.map((teacher: any) => (
                    <option key={teacher.id} value={teacher.id}>
                      {teacher.firstName} {teacher.lastName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Capacity</label>
                <Input
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: Number(e.target.value) })}
                  placeholder="e.g., 50"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Class description"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                  rows={3}
                />
              </div>
              <div className="md:col-span-2 flex gap-2">
                <Button type="submit" className="bg-green-600 hover:bg-green-700 text-white">
                  {editingId ? "Update" : "Create"}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="px-6 py-3 text-left text-sm font-semibold">Class Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Section</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Teacher</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Capacity</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-gray-600">
                      Loading...
                    </td>
                  </tr>
                ) : classes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-4 text-center text-gray-600">
                      No classes found
                    </td>
                  </tr>
                ) : (
                  classes.map((cls: any) => (
                    <tr key={cls.id} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium">{cls.className}</td>
                      <td className="px-6 py-4">{cls.section || "-"}</td>
                      <td className="px-6 py-4">{cls.teacherId ? "Assigned" : "Unassigned"}</td>
                      <td className="px-6 py-4">{cls.capacity || "-"}</td>
                      <td className="px-6 py-4 flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setFormData({
                              className: cls.className,
                              section: cls.section || "",
                              teacherId: cls.teacherId || 0,
                              capacity: cls.capacity || 0,
                              description: cls.description || "",
                            });
                            setEditingId(cls.id);
                            setShowForm(true);
                          }}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(cls.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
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
