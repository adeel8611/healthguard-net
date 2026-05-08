import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { supabase } from "@/integrations/supabase/client";
import { Bell, Calendar, FileText, Pill, Sparkles, Stethoscope, BrainCircuit, ShoppingCart } from "lucide-react";

export const Route = createFileRoute("/app/")({ component: Dashboard });

type Appt = { id: string; scheduled_at: string; reason: string | null; status: string; doctor_id: string; doctors: { user_id: string; specialization: string; profiles: { full_name: string | null } | null } | null };
type Reminder = { id: string; medicine_name: string; dosage: string | null; times: string[] };
type Report = { id: string; title: string; report_type: string | null; created_at: string };

function Dashboard() {
  const { user } = useAuth();
  const { cartCount } = useCart();
  const [name, setName] = useState<string>("");
  const [appts, setAppts] = useState<Appt[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [reports, setReports] = useState<Report[]>([]);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const [{ data: p }, { data: a }, { data: rm }, { data: rp }] = await Promise.all([
        supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
        supabase.from("appointments")
          .select("id, scheduled_at, reason, status, doctor_id, doctors(user_id, specialization)")
          .eq("patient_id", user.id)
          .gte("scheduled_at", new Date().toISOString())
          .order("scheduled_at", { ascending: true })
          .limit(3),
        supabase.from("medicine_reminders").select("id, medicine_name, dosage, times").eq("user_id", user.id).eq("is_active", true).limit(4),
        supabase.from("lab_reports").select("id, title, report_type, created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(3),
      ]);
      setName((p?.full_name as string) ?? "");

      if (a && a.length > 0) {
        const userIds = a.map(appt => appt.doctors?.user_id).filter(Boolean) as string[];
        let profilesData: { id: string; full_name: string | null }[] = [];

        if (userIds.length > 0) {
          const { data: profiles } = await supabase.from("profiles").select("id, full_name").in("id", userIds);
          profilesData = profiles || [];
        }

        const profileMap = new Map(profilesData.map(p => [p.id, p]));

        const apptsWithProfiles = a.map(appt => ({
          ...appt,
          doctors: appt.doctors ? {
            ...appt.doctors,
            profiles: appt.doctors.user_id ? profileMap.get(appt.doctors.user_id) || null : null
          } : null
        }));

        setAppts(apptsWithProfiles as Appt[]);
      } else {
        setAppts([]);
      }

      setReminders((rm as unknown as Reminder[]) ?? []);
      setReports((rp as unknown as Report[]) ?? []);
    })();
  }, [user]);

  const greet = new Date().getHours() < 12 ? "Good morning" : new Date().getHours() < 18 ? "Good afternoon" : "Good evening";
  const first = name?.split(" ")[0] || "there";

  return (
    <div>
      {/* Header */}
      <div className="bg-gradient-soft px-6 pt-10 pb-8 rounded-b-[2.5rem] relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-44 h-44 bg-gradient-warm opacity-30 blur-2xl rounded-full" />
        <div className="relative flex justify-between items-start">
          <div>
            <p className="text-sm text-muted-foreground">{greet},</p>
            <h1 className="font-display font-extrabold text-2xl">{first} 👋</h1>
            <p className="text-sm text-foreground/70 mt-1">How are you feeling today?</p>
          </div>
          <Link to="/app/cart" className="relative bg-card p-3 rounded-2xl shadow-card hover:shadow-glow transition-shadow">
            <ShoppingCart size={20} className="text-primary" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-destructive text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                {cartCount > 9 ? "9+" : cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Quick actions */}
      <div className="px-6 -mt-4 grid grid-cols-2 gap-3 relative z-10">
        <Link to="/app/symptoms" className="bg-gradient-medical text-medical-700 p-4 rounded-2xl shadow-glow border-2 border-medical-200 relative overflow-hidden">
          <div className="absolute -top-2 -right-2 w-12 h-12 bg-medical-300 rounded-full opacity-50 blur-xl" />
          <div className="relative flex items-start justify-between">
            <div>
              <Sparkles size={20} className="text-medical-600" />
              <div className="font-bold mt-2 text-medical-800">AI Symptom Check</div>
              <div className="text-xs text-medical-600 opacity-90">AI-powered analysis with charts</div>
            </div>
            <span className="bg-medical-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">NEW</span>
          </div>
        </Link>
        <Link to="/app/reminders" className="bg-gradient-mint text-accent-foreground p-4 rounded-2xl shadow-card">
          <Bell size={20} />
          <div className="font-bold mt-2">Reminders</div>
          <div className="text-xs opacity-90">Stay on schedule</div>
        </Link>
      </div>

      {/* Upcoming appointments */}
      <Section title="Upcoming appointments" icon={Calendar} action={<Link to="/app/doctors" className="text-xs text-primary font-semibold">Find doctor</Link>}>
        {appts.length === 0 ? (
          <Empty text="No upcoming appointments." />
        ) : (
          <div className="space-y-2">
            {appts.map((a) => (
              <div key={a.id} className="bg-card p-4 rounded-2xl shadow-card flex items-center gap-3">
                <div className="bg-primary-soft text-primary w-12 h-12 rounded-xl flex flex-col items-center justify-center">
                  <span className="text-[10px] font-bold uppercase">{new Date(a.scheduled_at).toLocaleString("en", { month: "short" })}</span>
                  <span className="text-base font-bold leading-none">{new Date(a.scheduled_at).getDate()}</span>
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{a.doctors?.profiles?.full_name ?? "Doctor"}</div>
                  <div className="text-xs text-muted-foreground">{a.doctors?.specialization} · {new Date(a.scheduled_at).toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" })}</div>
                </div>
                <span className="text-[10px] uppercase tracking-wide font-bold text-accent-foreground bg-accent/40 px-2 py-1 rounded-full">{a.status}</span>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Reminders */}
      <Section title="Today's medicines" icon={Pill} action={<Link to="/app/reminders" className="text-xs text-primary font-semibold">Manage</Link>}>
        {reminders.length === 0 ? (
          <Empty text="No active reminders." />
        ) : (
          <div className="space-y-2">
            {reminders.map((r) => (
              <div key={r.id} className="bg-card p-4 rounded-2xl shadow-card flex items-center gap-3">
                <div className="bg-warning/30 w-10 h-10 rounded-xl flex items-center justify-center">
                  <Pill size={18} className="text-warning-foreground" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{r.medicine_name}</div>
                  <div className="text-xs text-muted-foreground">{r.dosage || "—"} · {r.times.join(", ")}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      {/* Recent reports */}
      <Section title="Recent reports" icon={FileText} action={<Link to="/app/reports" className="text-xs text-primary font-semibold">View all</Link>}>
        {reports.length === 0 ? (
          <Empty text="No reports yet — upload your first one." />
        ) : (
          <div className="space-y-2">
            {reports.map((r) => (
              <div key={r.id} className="bg-card p-4 rounded-2xl shadow-card flex items-center gap-3">
                <div className="bg-accent/40 w-10 h-10 rounded-xl flex items-center justify-center">
                  <FileText size={18} className="text-accent-foreground" />
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm">{r.title}</div>
                  <div className="text-xs text-muted-foreground">{r.report_type || "Report"} · {new Date(r.created_at).toLocaleDateString()}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Section>

      <div className="h-4" />
    </div>
  );
}

function Section({ title, icon: Icon, action, children }: { title: string; icon: typeof Bell; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="px-6 mt-7">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-display font-bold text-base flex items-center gap-2"><Icon size={16} className="text-primary" /> {title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-2xl text-center">{text}</div>;
}
