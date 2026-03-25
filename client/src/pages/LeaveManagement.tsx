import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Calendar, Plus, Trash2, LogOut, CheckCircle2, Clock, XCircle } from "lucide-react";

export default function LeaveManagement() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    startDate: "",
    endDate: "",
    reason: "",
    leaveType: "sick",
  });

  if (!user) {
    navigate("/");
    return null;
  }

  const isAdmin = user.role === "admin";
  const { data: leaves = [], isLoading } = trpc.leaves.list.useQuery();
  const createMutation = trpc.leaves.create.useMutation();
  const approveMutation = trpc.leaves.approve.useMutation();
  const rejectMutation = trpc.leaves.reject.useMutation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createMutation.mutateAsync({
        ...formData,
        studentId: user.id,
      });
      setFormData({ startDate: "", endDate: "", reason: "", leaveType: "sick" });
      setShowForm(false);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleApprove = async (id: number) => {
    try {
      await approveMutation.mutateAsync({ id });
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const handleReject = async (id: number) => {
    try {
      await rejectMutation.mutateAsync({ id });
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle2 className="w-5 h-5 text-green-600" />;
      case "rejected":
        return <XCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Calendar className="w-8 h-8 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-900">Leave Management</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate(isAdmin ? "/admin/dashboard" : "/student/dashboard")}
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
        {!isAdmin && (
          <>
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-xl font-bold">My Leave Requests</h2>
              <Button
                onClick={() => setShowForm(!showForm)}
                className="bg-indigo-600 hover:bg-indigo-700 text-white"
              >
                <Plus className="w-4 h-4 mr-2" />
                Request Leave
              </Button>
            </div>

            {showForm && (
              <Card className="p-6 mb-6">
                <h3 className="text-lg font-bold mb-4">Request New Leave</h3>
                <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Start Date</label>
                    <Input
                      type="date"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">End Date</label>
                    <Input
                      type="date"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Leave Type</label>
                    <select
                      value={formData.leaveType}
                      onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                    >
                      <option value="sick">Sick Leave</option>
                      <option value="casual">Casual Leave</option>
                      <option value="emergency">Emergency Leave</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Reason</label>
                    <Input
                      value={formData.reason}
                      onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                      placeholder="Reason for leave"
                    />
                  </div>
                  <div className="md:col-span-2 flex gap-2">
                    <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
                      Submit Request
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() => setShowForm(false)}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </Card>
            )}
          </>
        )}

        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="px-6 py-3 text-left text-sm font-semibold">Student</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Start Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">End Date</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Type</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold">Status</th>
                  {isAdmin && <th className="px-6 py-3 text-left text-sm font-semibold">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 5} className="px-6 py-4 text-center text-gray-600">
                      Loading...
                    </td>
                  </tr>
                ) : leaves.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 7 : 5} className="px-6 py-4 text-center text-gray-600">
                      No leave requests found
                    </td>
                  </tr>
                ) : (
                  leaves.map((leave: any) => (
                    <tr key={leave.id} className="border-b hover:bg-gray-50">
                      <td className="px-6 py-4">{leave.studentName}</td>
                      <td className="px-6 py-4">{new Date(leave.startDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4">{new Date(leave.endDate).toLocaleDateString()}</td>
                      <td className="px-6 py-4 capitalize">{leave.leaveType}</td>
                      <td className="px-6 py-4 flex items-center gap-2">
                        {getStatusIcon(leave.status)}
                        <span className="capitalize">{leave.status}</span>
                      </td>
                      {isAdmin && leave.status === "pending" && (
                        <td className="px-6 py-4 flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => handleApprove(leave.id)}
                            className="bg-green-600 hover:bg-green-700 text-white"
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => handleReject(leave.id)}
                            className="bg-red-600 hover:bg-red-700 text-white"
                          >
                            Reject
                          </Button>
                        </td>
                      )}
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
