import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/account")({
  head: () => ({ meta: [{ title: "My account — RentX" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", search: { redirect: "/account", mode: "signin" } });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("full_name,phone").eq("id", user.id).maybeSingle().then(({ data }) => {
      setFullName(data?.full_name ?? "");
      setPhone(data?.phone ?? "");
    });
  }, [user]);

  const save = async () => {
    if (!user) return;
    setBusy(true);
    const { error } = await supabase.from("profiles").update({ full_name: fullName, phone }).eq("id", user.id);
    setBusy(false);
    if (error) toast.error(error.message);
    else toast.success("Profile updated");
  };

  if (!user) return null;
  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-display text-4xl font-semibold">My account</h1>
      <div className="mt-8 space-y-4 rounded-3xl border border-border/60 bg-card p-6 shadow-soft">
        <div className="space-y-2">
          <Label>Email</Label>
          <Input value={user.email ?? ""} disabled />
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <Button onClick={save} disabled={busy} className="rounded-full">{busy ? "Saving…" : "Save changes"}</Button>
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link to="/bookings" className="rounded-2xl border border-border/60 bg-card p-5 shadow-soft hover:-translate-y-0.5 transition-transform">
          <div className="font-display text-lg font-semibold">My bookings</div>
          <div className="text-sm text-muted-foreground">Track your rentals</div>
        </Link>
        <Link to="/vendor" className="rounded-2xl border border-border/60 bg-card p-5 shadow-soft hover:-translate-y-0.5 transition-transform">
          <div className="font-display text-lg font-semibold">Vendor dashboard</div>
          <div className="text-sm text-muted-foreground">Manage your listings</div>
        </Link>
      </div>
    </div>
  );
}
