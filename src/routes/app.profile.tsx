import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LogOut, User as UserIcon, Stethoscope, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/app/profile")({ component: Profile });

function Profile() {
  const { user, roles, signOut } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");

  useEffect(() => {
    if (!user) return;
    void supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle().then(({ data }) => setName((data?.full_name as string) ?? ""));
  }, [user]);

  const isDoctor = roles.includes("doctor");
  const isAdmin = roles.includes("admin");

  return (
    <div>
      <div className="bg-gradient-soft px-6 pt-10 pb-8 rounded-b-[2rem] text-center">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-warm text-primary-foreground flex items-center justify-center font-bold text-2xl shadow-glow">
          {(name || user?.email || "U")[0].toUpperCase()}
        </div>
        <h1 className="font-display font-extrabold text-xl mt-3">{name || "Your profile"}</h1>
        <p className="text-sm text-muted-foreground">{user?.email}</p>
        <div className="flex justify-center gap-2 mt-3">
          {roles.map((r) => (
            <span key={r} className="text-[10px] uppercase tracking-wide font-bold bg-primary-soft text-primary px-2.5 py-1 rounded-full">{r}</span>
          ))}
        </div>
      </div>

      <div className="px-6 py-5 space-y-2">
        {isDoctor && (
          <button onClick={() => navigate({ to: "/doctor" })} className="w-full bg-card p-4 rounded-2xl shadow-card flex items-center gap-3">
            <div className="bg-accent/40 w-10 h-10 rounded-xl flex items-center justify-center"><Stethoscope size={18} className="text-accent-foreground" /></div>
            <span className="flex-1 text-left font-semibold">Doctor dashboard</span>
          </button>
        )}
        {isAdmin && (
          <button onClick={() => navigate({ to: "/admin" })} className="w-full bg-card p-4 rounded-2xl shadow-card flex items-center gap-3">
            <div className="bg-warning/30 w-10 h-10 rounded-xl flex items-center justify-center"><ShieldCheck size={18} className="text-warning-foreground" /></div>
            <span className="flex-1 text-left font-semibold">Admin panel</span>
          </button>
        )}
        <div className="bg-card p-4 rounded-2xl shadow-card flex items-center gap-3">
          <div className="bg-primary-soft w-10 h-10 rounded-xl flex items-center justify-center"><UserIcon size={18} className="text-primary" /></div>
          <span className="flex-1 text-left font-semibold">Account</span>
          <span className="text-xs text-muted-foreground">{user?.email}</span>
        </div>
        <button onClick={async () => { await signOut(); navigate({ to: "/" }); }}
          className="w-full bg-destructive/10 text-destructive p-4 rounded-2xl flex items-center gap-3 font-semibold mt-4">
          <LogOut size={18} /> Sign out
        </button>
        <p className="text-xs text-center text-muted-foreground mt-6 px-4">
          CareNest is not a substitute for professional medical advice, diagnosis, or treatment.
        </p>
      </div>
    </div>
  );
}
