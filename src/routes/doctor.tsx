import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Calendar, Stethoscope } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/doctor")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth/login" });
  },
  component: DoctorDashboard,
});

function DoctorDashboard() {
  const { user, roles } = useAuth();
  const [appts, setAppts] = useState<{ id: string; scheduled_at: string; reason: string | null; status: string }[]>([]);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const { data: doc } = await supabase.from("doctors").select("id").eq("user_id", user.id).maybeSingle();
      if (!doc) return;
      const { data } = await supabase.from("appointments").select("id, scheduled_at, reason, status").eq("doctor_id", doc.id).order("scheduled_at");
      setAppts(data ?? []);
    })();
  }, [user]);

  if (!roles.includes("doctor")) {
    return <div className="p-8 text-center">Doctor access required.</div>;
  }

  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-md">
        <div className="bg-gradient-mint text-accent-foreground px-6 pt-10 pb-8 rounded-b-[2rem]">
          <Link to="/app" className="inline-flex items-center gap-1 text-sm font-semibold mb-3"><ArrowLeft size={14} /> Back</Link>
          <div className="flex items-center gap-2 mb-1"><Stethoscope size={18} /><span className="text-xs font-bold uppercase">Doctor</span></div>
          <h1 className="font-display font-extrabold text-2xl">Your appointments</h1>
        </div>
        <div className="px-6 py-4 space-y-2">
          {appts.length === 0 && <div className="text-center py-12 text-sm text-muted-foreground bg-muted/40 rounded-2xl">No appointments yet. Complete your doctor profile in the database to appear in patient search.</div>}
          {appts.map((a) => (
            <div key={a.id} className="bg-card p-4 rounded-2xl shadow-card flex items-center gap-3">
              <Calendar size={18} className="text-primary" />
              <div className="flex-1">
                <div className="font-semibold text-sm">{new Date(a.scheduled_at).toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">{a.reason || "—"}</div>
              </div>
              <span className="text-[10px] uppercase font-bold bg-primary-soft text-primary px-2 py-1 rounded-full">{a.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
