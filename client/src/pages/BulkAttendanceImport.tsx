import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { Upload, LogOut, CheckCircle2, AlertCircle } from "lucide-react";

export default function BulkAttendanceImport() {
  const { user, logout } = useAuth();
  const [, navigate] = useLocation();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<any[]>([]);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  if (user?.role !== "admin" && user?.role !== "teacher") {
    navigate("/");
    return null;
  }

  const importMutation = trpc.attendance.bulkImport.useMutation();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const csv = event.target?.result as string;
        const lines = csv.split("\n").slice(1, 6);
        const parsed = lines.map(line => {
          const [studentId, date, status] = line.split(",");
          return { studentId, date, status };
        }).filter(r => r.studentId);
        setPreview(parsed);
      };
      reader.readAsText(selectedFile);
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploadStatus("loading");
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const csv = event.target?.result as string;
        const lines = csv.split("\n").slice(1);
        const records = lines
          .map(line => {
            const [studentId, date, status] = line.split(",").map(s => s.trim());
            return { studentId: Number(studentId), date, status };
          })
          .filter(r => r.studentId && r.date && r.status);

        try {
          await importMutation.mutateAsync({ records });
          setUploadStatus("success");
          setMessage(`Successfully imported ${records.length} attendance records`);
          setFile(null);
          setPreview([]);
        } catch (error) {
          setUploadStatus("error");
          setMessage("Error importing records. Please check the file format.");
        }
      };
      reader.readAsText(file);
    } catch (error) {
      setUploadStatus("error");
      setMessage("Error reading file");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Upload className="w-8 h-8 text-teal-600" />
            <h1 className="text-2xl font-bold text-gray-900">Bulk Attendance Import</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => navigate(user?.role === "admin" ? "/admin/dashboard" : "/teacher/dashboard")}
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

      <main className="max-w-4xl mx-auto px-4 py-8">
        <Card className="p-8 mb-6">
          <h2 className="text-lg font-bold mb-4">Upload CSV File</h2>
          <p className="text-gray-600 mb-4">
            CSV format: studentId, date (YYYY-MM-DD), status (present/absent/late)
          </p>
          
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-4">
            <input
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
              id="file-input"
            />
            <label htmlFor="file-input" className="cursor-pointer">
              <div className="flex flex-col items-center">
                <Upload className="w-12 h-12 text-gray-400 mb-2" />
                <p className="font-medium">{file ? file.name : "Click to upload or drag and drop"}</p>
                <p className="text-sm text-gray-500">CSV files only</p>
              </div>
            </label>
          </div>

          {preview.length > 0 && (
            <div className="mb-4">
              <h3 className="font-medium mb-2">Preview (first 5 rows)</h3>
              <div className="bg-gray-50 rounded p-4 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-2">Student ID</th>
                      <th className="text-left py-2">Date</th>
                      <th className="text-left py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.map((row, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="py-2">{row.studentId}</td>
                        <td className="py-2">{row.date}</td>
                        <td className="py-2">{row.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {uploadStatus === "success" && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span className="text-green-800">{message}</span>
            </div>
          )}

          {uploadStatus === "error" && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="text-red-800">{message}</span>
            </div>
          )}

          <Button
            onClick={handleUpload}
            disabled={!file || uploadStatus === "loading"}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white h-12"
          >
            {uploadStatus === "loading" ? "Uploading..." : "Upload Attendance"}
          </Button>
        </Card>

        <Card className="p-6">
          <h3 className="font-bold mb-4">CSV Format Example</h3>
          <div className="bg-gray-50 p-4 rounded font-mono text-sm overflow-x-auto">
            <pre>{`studentId,date,status
1,2026-03-25,present
2,2026-03-25,absent
3,2026-03-25,late
4,2026-03-25,present
5,2026-03-25,present`}</pre>
          </div>
        </Card>
      </main>
    </div>
  );
}
