import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Logo } from "@/components/app/Logo";
import { toast } from "sonner";

const schema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(72),
});

export const Route = createFileRoute("/auth/login")({ component: LoginPage });

function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = schema.safeParse({ email: fd.get("email"), password: fd.get("password") });
    if (!parsed.success) { toast.error("Enter email and password"); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword(parsed.data);
    setLoading(false);
    if (error) { toast.error(error.message); return; }
    toast.success("Welcome back!");
    navigate({ to: "/app" });
  };

  const onGoogle = async () => {
    const r = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin + "/app" });
    if (r.error) toast.error("Google sign-in failed");
  };

  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-md p-6">
        <Link to="/" className="inline-block mb-8"><Logo /></Link>
        <h1 className="font-display font-extrabold text-3xl mb-1">Welcome back</h1>
        <p className="text-muted-foreground mb-6">Sign in to continue your care journey.</p>

        <form onSubmit={onSubmit} className="space-y-3">
          <input name="email" type="email" placeholder="Email" autoComplete="email"
            className="w-full px-4 py-3.5 rounded-2xl bg-card border border-border focus:border-primary focus:outline-none transition" />
          <input name="password" type="password" placeholder="Password" autoComplete="current-password"
            className="w-full px-4 py-3.5 rounded-2xl bg-card border border-border focus:border-primary focus:outline-none transition" />
          <button type="submit" disabled={loading}
            className="w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-2xl shadow-glow disabled:opacity-60">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-border" />
          <span className="text-xs text-muted-foreground">or</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        <button onClick={onGoogle} className="w-full bg-card border border-border font-semibold py-3.5 rounded-2xl">
          Continue with Google
        </button>

        <p className="text-center text-sm text-muted-foreground mt-6">
          New here? <Link to="/auth/signup" className="text-primary font-semibold">Create account</Link>
        </p>
      </div>
    </div>
  );
}
