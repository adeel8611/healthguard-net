import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Logo } from "@/components/app/Logo";
import { Heart, Stethoscope, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

const schema = z.object({
  full_name: z.string().trim().min(2, "Enter your name").max(80),
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(8, "At least 8 characters").max(72),
  role: z.enum(["patient", "doctor", "admin"]),
});

export const Route = createFileRoute("/auth/signup")({ component: SignupPage });

const roles = [
  { value: "patient", label: "Patient", desc: "I want to manage my health", icon: Heart },
  { value: "doctor", label: "Doctor", desc: "I treat patients", icon: Stethoscope },
  { value: "admin", label: "Admin", desc: "I manage the platform", icon: ShieldCheck },
] as const;

function SignupPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<"patient" | "doctor" | "admin">("patient");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse({
      full_name: fd.get("full_name"),
      email: fd.get("email"),
      password: fd.get("password"),
      role,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: parsed.data.full_name, role: parsed.data.role },
      },
    });
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    if (data.session) {
      toast.success("Welcome to health Care!");
      navigate({ to: "/app" });
    } else {
      toast.success("Check your email to confirm your account.");
    }
  };

  const onGoogle = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/app" });
    if (r.error) toast.error("Google sign-in failed");
  };

  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-md p-6">
        <Link to="/" className="inline-block mb-6"><Logo /></Link>
        <h1 className="font-display font-extrabold text-3xl mb-1">Create your account</h1>
        <p className="text-muted-foreground mb-6">Join health Care in less than a minute.</p>

        <div className="grid grid-cols-3 gap-2 mb-5">
          {roles.map((r) => {
            const Icon = r.icon;
            const active = role === r.value;
            return (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={`p-3 rounded-2xl border-2 text-left transition ${active ? "border-primary bg-primary-soft" : "border-border bg-card"}`}
              >
                <Icon size={18} className={active ? "text-primary" : "text-muted-foreground"} />
                <div className="text-xs font-semibold mt-2">{r.label}</div>
              </button>
            );
          })}
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <input name="full_name" placeholder="Full name" autoComplete="name"
            className="w-full px-4 py-3.5 rounded-2xl bg-card border border-border focus:border-primary focus:outline-none transition" />
          <input name="email" type="email" placeholder="Email" autoComplete="email"
            className="w-full px-4 py-3.5 rounded-2xl bg-card border border-border focus:border-primary focus:outline-none transition" />
          <input name="password" type="password" placeholder="Password (min 8 characters)" autoComplete="new-password"
            className="w-full px-4 py-3.5 rounded-2xl bg-card border border-border focus:border-primary focus:outline-none transition" />
          <button type="submit" disabled={loading}
            className="w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-2xl shadow-glow disabled:opacity-60">
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground">or</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        <button onClick={onGoogle} className="w-full bg-card border border-border font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2">
          <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35.5 24 35.5c-6.4 0-11.5-5.1-11.5-11.5S17.6 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.4 29 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 16 19 12.5 24 12.5c2.9 0 5.6 1.1 7.6 2.9l5.7-5.7C33.6 6.4 29 4.5 24 4.5 16.3 4.5 9.7 8.9 6.3 14.7z"/><path fill="#4CAF50" d="M24 43.5c5 0 9.5-1.9 12.9-5l-6-5c-1.9 1.4-4.3 2.3-6.9 2.3-5.3 0-9.7-3.1-11.3-7.4l-6.5 5C9.5 39 16.2 43.5 24 43.5z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4-4 5.3l6 5C40.9 35 43.5 30 43.5 24c0-1.2-.1-2.4 .1-3.5z"/></svg>
          Continue with Google
        </button>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account? <Link to="/auth/login" className="text-primary font-semibold">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
