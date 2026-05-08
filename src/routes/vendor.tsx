import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

interface Listing {
  id: string;
  title: string;
  price_per_day: number;
  is_available: boolean;
  images: string[] | null;
}

export const Route = createFileRoute("/vendor")({
  head: () => ({ meta: [{ title: "Vendor dashboard — RentX" }] }),
  component: VendorPage,
});

function VendorPage() {
  const { user, isVendor, loading } = useAuth();
  const navigate = useNavigate();
  const [listings, setListings] = useState<Listing[]>([]);
  const [bookings, setBookings] = useState<{ id: string; start_date: string; end_date: string; total_price: number; status: string; product_title?: string }[]>([]);

  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/auth", search: { redirect: "/vendor", mode: "signin" } });
    else if (!isVendor) navigate({ to: "/become-vendor" });
  }, [user, isVendor, loading, navigate]);

  useEffect(() => {
    if (!user || !isVendor) return;
    supabase.from("products").select("id,title,price_per_day,is_available,images").eq("vendor_id", user.id).order("created_at", { ascending: false })
      .then(({ data }) => setListings(data ?? []));
    supabase.from("bookings")
      .select("id,start_date,end_date,total_price,status,product:products!inner(title,vendor_id)")
      .eq("product.vendor_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setBookings((data ?? []).map((b: { id: string; start_date: string; end_date: string; total_price: number; status: string; product: { title: string } | null }) => ({
          id: b.id, start_date: b.start_date, end_date: b.end_date, total_price: b.total_price, status: b.status, product_title: b.product?.title,
        })));
      });
  }, [user, isVendor]);

  if (!user || !isVendor) return null;
  const earnings = bookings.filter((b) => b.status !== "cancelled").reduce((a, b) => a + Number(b.total_price), 0);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-semibold">Vendor dashboard</h1>
          <p className="text-muted-foreground">Manage your listings and bookings.</p>
        </div>
        <Link to="/vendor/new"><Button className="rounded-full"><Plus className="mr-1 h-4 w-4" />New listing</Button></Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat label="Listings" value={listings.length} />
        <Stat label="Bookings" value={bookings.length} />
        <Stat label="Earnings" value={`$${earnings.toFixed(0)}`} />
      </div>

      <h2 className="mt-12 font-display text-2xl font-semibold">My listings</h2>
      {listings.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
          <p className="text-muted-foreground">No listings yet.</p>
          <Link to="/vendor/new"><Button className="mt-3 rounded-full">Create your first listing</Button></Link>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((l) => (
            <Link key={l.id} to="/products/$id" params={{ id: l.id }} className="flex items-center gap-4 rounded-2xl border border-border/60 bg-card p-3 shadow-soft hover:-translate-y-0.5 transition-transform">
              <div className="h-20 w-20 overflow-hidden rounded-xl bg-secondary">
                {l.images?.[0] && <img src={l.images[0]} alt={l.title} className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="line-clamp-1 font-display text-lg font-medium">{l.title}</div>
                <div className="text-sm text-muted-foreground">${Number(l.price_per_day).toFixed(0)}/day · {l.is_available ? "Available" : "Hidden"}</div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <h2 className="mt-12 font-display text-2xl font-semibold">Bookings</h2>
      {bookings.length === 0 ? (
        <div className="mt-3 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-muted-foreground">No bookings yet.</div>
      ) : (
        <div className="mt-4 grid gap-3">
          {bookings.map((b) => (
            <div key={b.id} className="flex items-center justify-between rounded-2xl border border-border/60 bg-card p-4">
              <div>
                <div className="font-medium">{b.product_title}</div>
                <div className="text-sm text-muted-foreground">{b.start_date} → {b.end_date}</div>
              </div>
              <div className="text-right">
                <div className="text-xs uppercase tracking-widest text-muted-foreground">{b.status}</div>
                <div className="font-semibold">${Number(b.total_price).toFixed(2)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-border/60 bg-card p-5 shadow-soft">
      <div className="text-xs uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-1 font-display text-3xl font-semibold">{value}</div>
    </div>
  );
}
