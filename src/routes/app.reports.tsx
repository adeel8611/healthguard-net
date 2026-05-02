import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Upload, FileText, Trash2, Filter } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

type Report = { id: string; title: string; report_type: string | null; file_path: string; file_type: string | null; report_date: string | null; created_at: string; notes: string | null };

export const Route = createFileRoute("/app/reports")({ component: Reports });

const TYPES = ["Blood test", "X-ray", "MRI", "CT scan", "Ultrasound", "Urine test", "Other"];

function Reports() {
  const { user } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [reportType, setReportType] = useState(TYPES[0]);
  const [notes, setNotes] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    if (!user) return;
    let q = supabase.from("lab_reports").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    if (filter !== "all") q = q.eq("report_type", filter);
    const { data } = await q;
    setReports((data as Report[]) ?? []);
  };
  useEffect(() => { void load(); }, [user, filter]);

  const onUpload = async () => {
    if (!user || !fileRef.current?.files?.[0] || !title.trim()) {
      toast.error("Title and file are required"); return;
    }
    const file = fileRef.current.files[0];
    if (file.size > 10 * 1024 * 1024) { toast.error("Max 10MB"); return; }
    setUploading(true);
    try {
      const path = `${user.id}/${Date.now()}-${file.name}`;
      const { error: upErr } = await supabase.storage.from("lab-reports").upload(path, file);
      if (upErr) { toast.error(upErr.message); setUploading(false); return; }
      const { error: insErr } = await supabase.from("lab_reports").insert({
        user_id: user.id, title: title.slice(0, 200), report_type: reportType, file_path: path, file_type: file.type, notes: notes.slice(0, 1000), report_date: new Date().toISOString().slice(0, 10),
      });
      setUploading(false);
      if (insErr) { toast.error(insErr.message); return; }
      toast.success("Report uploaded successfully!");
      setShowForm(false); setTitle(""); setNotes(""); if (fileRef.current) fileRef.current.value = "";
      await load();
    } catch (err) {
      setUploading(false);
      toast.error("Failed to upload report. Please try again.");
      console.error("Upload error:", err);
    }
  };

  const view = async (path: string) => {
    const { data } = await supabase.storage.from("lab-reports").createSignedUrl(path, 60);
    if (data?.signedUrl) window.open(data.signedUrl, "_blank");
  };

  const remove = async (r: Report) => {
    if (!confirm("Delete this report?")) return;
    await supabase.storage.from("lab-reports").remove([r.file_path]);
    await supabase.from("lab_reports").delete().eq("id", r.id);
    toast.success("Deleted");
    void load();
  };

  return (
    <div>
      <div className="bg-gradient-soft px-6 pt-10 pb-6 rounded-b-[2rem]">
        <div className="flex justify-between items-center mb-3">
          <h1 className="font-display font-extrabold text-2xl">Lab Reports</h1>
          <button onClick={() => setShowForm(true)} className="bg-primary text-primary-foreground p-3 rounded-2xl shadow-glow">
            <Upload size={18} />
          </button>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <FilterChip active={filter === "all"} onClick={() => setFilter("all")}>All</FilterChip>
          {TYPES.map((t) => (
            <FilterChip key={t} active={filter === t} onClick={() => setFilter(t)}>{t}</FilterChip>
          ))}
        </div>
      </div>

      <div className="px-6 py-4 space-y-2">
        {reports.length === 0 && (
          <div className="text-center py-12 bg-muted/40 rounded-2xl">
            <Filter size={28} className="mx-auto text-muted-foreground mb-2" />
            <p className="text-sm text-muted-foreground">No reports yet — tap upload above.</p>
          </div>
        )}
        {reports.map((r) => (
          <div key={r.id} className="bg-card p-4 rounded-2xl shadow-card flex items-center gap-3">
            <button onClick={() => void view(r.file_path)} className="flex items-center gap-3 flex-1 text-left min-w-0">
              <div className="bg-accent/40 w-11 h-11 rounded-xl flex items-center justify-center">
                <FileText size={20} className="text-accent-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold truncate">{r.title}</div>
                <div className="text-xs text-muted-foreground">{r.report_type} · {new Date(r.created_at).toLocaleDateString()}</div>
              </div>
            </button>
            <button onClick={() => void remove(r)} className="p-2 text-muted-foreground hover:text-destructive">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-end" onClick={() => setShowForm(false)}>
          <div className="bg-card w-full max-w-md mx-auto rounded-t-3xl p-6 max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <div className="w-10 h-1.5 bg-border rounded-full" />
              <div className="flex gap-2">
                <button onClick={onUpload} disabled={uploading}
                  className="text-sm font-semibold px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed">
                  {uploading ? "Uploading..." : "Upload"}
                </button>
                <button onClick={() => setShowForm(false)} className="text-muted-foreground hover:text-foreground text-sm font-semibold px-4 py-2">Cancel</button>
              </div>
            </div>
            <h2 className="font-display font-bold text-xl mb-4">Upload report</h2>

            <div className="flex-1 min-h-0 overflow-y-auto space-y-3">
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" maxLength={200}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border" />
              <select value={reportType} onChange={(e) => setReportType(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border">
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <input ref={fileRef} type="file" accept="image/*,.pdf"
                className="w-full text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-primary-soft file:text-primary file:px-4 file:py-2 file:font-semibold" />
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={1000} rows={2} placeholder="Notes (optional)"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border" />
            </div>

            <div className="mt-4 pt-4 border-t border-border">
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${active ? "bg-primary text-primary-foreground" : "bg-card text-foreground border border-border"}`}>{children}</button>
  );
}
