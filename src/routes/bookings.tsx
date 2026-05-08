import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";

interface Row {
  id: string;
  start_date: string;
  end_date: string;
  total_price: number;
  status: string;
  product: { id: string; title: string; images: string[] | null } | null;
}

export const Route = createFileRoute("/bookings")({
  head: () => ({ meta: [{ title: "My bookings — RentX" }] }),
  component: BookingsPage,
});

function BookingsPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [rows, setRows] = useState<Row[]>([]);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth", search: { redirect: "/bookings", mode: "signin" } });
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("bookings")
      .select("id,start_date,end_date,total_price,status,product:products(id,title,images)")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => setRows((data as unknown as Row[]) ?? []));
  }, [user]);

  if (!user) return null;
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-display text-4xl font-semibold">My bookings</h1>
      <p className="text-muted-foreground">All your rental requests in one place.</p>
      {rows.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
          <p>You haven't booked anything yet.</p>
          <Link to="/browse" className="mt-2 inline-block text-primary underline">Browse rentals</Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-4">
          {rows.map((r) => (
            <Link
              key={r.id}
              to="/products/$id"
              params={{ id: r.product?.id ?? "" }}
              className="flex items-center gap-4 rounded-2xl border border-border/60 bg-card p-4 shadow-soft hover:-translate-y-0.5 transition-transform"
            >
              <div className="h-20 w-20 overflow-hidden rounded-xl bg-secondary">
                {r.product?.images?.[0] && <img src={r.product.images[0]} alt={r.product.title} className="h-full w-full object-cover" />}
              </div>
              <div className="flex-1">
                <div className="font-display text-lg font-medium">{r.product?.title ?? "Item"}</div>
                <div className="text-sm text-muted-foreground">{r.start_date} → {r.end_date}</div>
              </div>
              <div className="text-right">
                <Badge variant={r.status === "confirmed" ? "default" : r.status === "cancelled" ? "destructive" : "secondary"}>{r.status}</Badge>
                <div className="mt-1 font-semibold">${Number(r.total_price).toFixed(2)}</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
