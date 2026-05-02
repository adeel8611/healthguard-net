import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Plus, Bell, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

type Reminder = { id: string; medicine_name: string; dosage: string | null; times: string[]; days_of_week: number[]; is_active: boolean };

export const Route = createFileRoute("/app/reminders")({ component: Reminders });

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function Reminders() {
  const { user } = useAuth();
  const [items, setItems] = useState<Reminder[]>([]);
  const [show, setShow] = useState(false);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [times, setTimes] = useState<string[]>(["08:00"]);
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    if (!user) return;
    const { data } = await supabase.from("medicine_reminders").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    setItems((data as Reminder[]) ?? []);
  };
  useEffect(() => { void load(); }, [user]);

  const save = async () => {
    if (!user || !name.trim()) { toast.error("Medicine name required"); return; }
    setSaving(true);
    try {
      const { error } = await supabase.from("medicine_reminders").insert({
        user_id: user.id, medicine_name: name.slice(0, 100), dosage: dosage.slice(0, 100), times, days_of_week: days, is_active: true,
      });
      if (error) { toast.error(error.message); setSaving(false); return; }
      toast.success("Reminder added successfully!");
      setShow(false); setName(""); setDosage(""); setTimes(["08:00"]); setDays([0, 1, 2, 3, 4, 5, 6]);
      await load();
    } catch (err) {
      toast.error("Failed to save reminder. Please try again.");
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (r: Reminder) => {
    await supabase.from("medicine_reminders").update({ is_active: !r.is_active }).eq("id", r.id);
    void load();
  };

  const del = async (id: string) => {
    if (!confirm("Delete reminder?")) return;
    await supabase.from("medicine_reminders").delete().eq("id", id);
    void load();
  };

  return (
    <div>
      <div className="bg-gradient-soft px-6 pt-10 pb-6 rounded-b-[2rem]">
        <div className="flex justify-between items-center">
          <h1 className="font-display font-extrabold text-2xl">Reminders</h1>
          <button onClick={() => setShow(true)} className="bg-primary text-primary-foreground p-3 rounded-2xl shadow-glow">
            <Plus size={18} />
          </button>
        </div>
        <p className="text-sm text-muted-foreground mt-1">Stay on top of your medication.</p>
      </div>

      <div className="px-6 py-4 space-y-2">
        {items.length === 0 && <div className="text-center py-12 text-sm text-muted-foreground bg-muted/40 rounded-2xl">No reminders yet.</div>}
        {items.map((r) => (
          <div key={r.id} className={`p-4 rounded-2xl shadow-card flex items-center gap-3 ${r.is_active ? "bg-card" : "bg-muted/40 opacity-70"}`}>
            <div className="bg-warning/30 w-11 h-11 rounded-xl flex items-center justify-center">
              <Bell size={18} className="text-warning-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold">{r.medicine_name}</div>
              <div className="text-xs text-muted-foreground">{r.dosage || "—"} · {r.times.join(", ")}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">{r.days_of_week.length === 7 ? "Every day" : r.days_of_week.map((d) => DAYS[d]).join(" ")}</div>
            </div>
            <button onClick={() => void toggle(r)} className={`text-xs font-bold px-3 py-1 rounded-full ${r.is_active ? "bg-success/20 text-success-foreground" : "bg-border text-muted-foreground"}`}>
              {r.is_active ? "ON" : "OFF"}
            </button>
            <button onClick={() => void del(r.id)} className="p-1.5 text-muted-foreground hover:text-destructive">
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {show && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-end" onClick={() => setShow(false)}>
          <div className="bg-card w-full max-w-md mx-auto rounded-t-3xl p-6 max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <div className="w-10 h-1.5 bg-border rounded-full" />
              <div className="flex gap-2">
                <button onClick={save} disabled={saving}
                  className="text-sm font-semibold px-4 py-2 rounded-xl bg-primary text-primary-foreground hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed">
                  {saving ? "Saving..." : "Save"}
                </button>
                <button onClick={() => setShow(false)} className="text-muted-foreground hover:text-foreground text-sm font-semibold px-4 py-2">Cancel</button>
              </div>
            </div>
            <h2 className="font-display font-bold text-xl mb-4">New reminder</h2>

            <div className="flex-1 min-h-0 overflow-y-auto space-y-3">
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Medicine name" maxLength={100}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border" />
              <input value={dosage} onChange={(e) => setDosage(e.target.value)} placeholder="Dosage (e.g. 1 tablet)" maxLength={100}
                className="w-full px-4 py-3 rounded-xl bg-background border border-border" />

              <label className="text-xs font-bold uppercase text-muted-foreground">Times</label>
              <div className="space-y-2">
                {times.map((t, i) => (
                  <div key={i} className="flex gap-2">
                    <input type="time" value={t}
                      onChange={(e) => { const n = [...times]; n[i] = e.target.value; setTimes(n); }}
                      className="flex-1 px-4 py-3 rounded-xl bg-background border border-border" />
                    {times.length > 1 && (
                      <button onClick={() => setTimes(times.filter((_, j) => j !== i))} className="px-3 text-muted-foreground">×</button>
                    )}
                  </div>
                ))}
                <button onClick={() => setTimes([...times, "12:00"])} className="text-xs text-primary font-semibold">+ Add time</button>
              </div>

              <label className="text-xs font-bold uppercase text-muted-foreground">Days</label>
              <div className="flex gap-1.5">
                {DAYS.map((d, i) => {
                  const on = days.includes(i);
                  return (
                    <button key={i} onClick={() => setDays(on ? days.filter((x) => x !== i) : [...days, i].sort())}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold ${on ? "bg-primary text-primary-foreground" : "bg-background border border-border text-muted-foreground"}`}>
                      {d[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-border">
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
