import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, ShieldCheck, Users, Pill, Stethoscope } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth/login" });
  },
  component: AdminPanel,
});

function AdminPanel() {
  const { roles } = useAuth();
  const [stats, setStats] = useState({ users: 0, doctors: 0, medicines: 0, appointments: 0 });

  useEffect(() => {
    void (async () => {
      const [u, d, m, a] = await Promise.all([
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("doctors").select("id", { count: "exact", head: true }),
        supabase.from("medicines").select("id", { count: "exact", head: true }),
        supabase.from("appointments").select("id", { count: "exact", head: true }),
      ]);
      setStats({ users: u.count ?? 0, doctors: d.count ?? 0, medicines: m.count ?? 0, appointments: a.count ?? 0 });
    })();
  }, []);

  if (!roles.includes("admin")) {
    return <div className="p-8 text-center">Admin access required. Ask another admin to grant you the role.</div>;
  }

  const cards = [
    { label: "Users", value: stats.users, icon: Users, tone: "bg-gradient-warm text-primary-foreground" },
    { label: "Doctors", value: stats.doctors, icon: Stethoscope, tone: "bg-gradient-mint text-accent-foreground" },
    { label: "Medicines", value: stats.medicines, icon: Pill, tone: "bg-card" },
    { label: "Appointments", value: stats.appointments, icon: ShieldCheck, tone: "bg-card" },
  ];

  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-md">
        <div className="bg-gradient-soft px-6 pt-10 pb-8 rounded-b-[2rem]">
          <Link to="/app" className="inline-flex items-center gap-1 text-sm font-semibold mb-3"><ArrowLeft size={14} /> Back</Link>
          <h1 className="font-display font-extrabold text-2xl flex items-center gap-2"><ShieldCheck size={22} className="text-primary" /> Admin</h1>
          <p className="text-sm text-muted-foreground mt-1">Platform overview</p>
        </div>
        <div className="px-6 py-4 grid grid-cols-2 gap-3">
          {cards.map((c) => {
            const Icon = c.icon;
            return (
              <div key={c.label} className={`${c.tone} p-4 rounded-2xl shadow-card`}>
                <Icon size={20} />
                <div className="font-display font-extrabold text-3xl mt-2">{c.value}</div>
                <div className="text-xs opacity-80">{c.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
