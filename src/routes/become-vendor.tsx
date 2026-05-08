import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Sparkles, Wallet, Megaphone } from "lucide-react";

export const Route = createFileRoute("/become-vendor")({
  head: () => ({ meta: [{ title: "Become a vendor — RentX" }] }),
  component: BecomeVendor,
});

function BecomeVendor() {
  const { user, isVendor, refreshRoles, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && isVendor) navigate({ to: "/vendor" });
  }, [isVendor, loading, navigate]);

  const become = async () => {
    if (!user) {
      navigate({ to: "/auth", search: { redirect: "/become-vendor", mode: "signup" } });
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("user_roles").insert({ user_id: user.id, role: "vendor" });
    setBusy(false);
    if (error && !error.message.includes("duplicate")) {
      toast.error(error.message);
      return;
    }
    await refreshRoles();
    toast.success("You're now a RentX vendor!");
    navigate({ to: "/vendor" });
  };

  return (
    <div className="container mx-auto max-w-3xl px-4 py-16 text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-secondary/60 px-3 py-1 text-xs uppercase tracking-widest text-muted-foreground">
        <Sparkles className="h-3 w-3" /> For owners
      </span>
      <h1 className="mt-5 font-display text-5xl font-semibold leading-tight md:text-6xl">Earn from what you already own.</h1>
      <p className="mt-4 text-lg text-muted-foreground">List dresses, cars, jewelry, or cameras and start getting bookings the same day.</p>

      <div className="mt-10 grid gap-4 text-left md:grid-cols-3">
        {[
          { icon: Megaphone, t: "Reach renters", b: "Show up in search and category pages instantly." },
          { icon: Wallet, t: "Set your price", b: "You decide the daily rate and availability." },
          { icon: Sparkles, t: "Stay in control", b: "Approve bookings and manage everything in one dashboard." },
        ].map((x) => (
          <div key={x.t} className="rounded-2xl border border-border/60 bg-card p-5 shadow-soft">
            <x.icon className="h-5 w-5 text-primary" />
            <div className="mt-3 font-display text-lg font-semibold">{x.t}</div>
            <div className="text-sm text-muted-foreground">{x.b}</div>
          </div>
        ))}
      </div>

      <Button size="lg" onClick={become} disabled={busy} className="mt-10 rounded-full px-8">
        {busy ? "Setting up…" : user ? "Start listing" : "Sign up & start listing"}
      </Button>
      <p className="mt-3 text-xs text-muted-foreground">Free to join. <Link to="/" className="underline">Back to home</Link></p>
    </div>
  );
}
