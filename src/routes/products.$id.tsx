import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { MapPin, Star, ShieldCheck } from "lucide-react";
import type { DateRange } from "react-day-picker";

interface ProductFull {
  id: string;
  vendor_id: string;
  title: string;
  description: string | null;
  price_per_day: number;
  location: string | null;
  images: string[];
  is_available: boolean;
  category: { name: string; slug: string } | null;
}

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
}

export const Route = createFileRoute("/products/$id")({
  head: ({ params }) => ({
    meta: [{ title: `Rental — RentX` }, { name: "description", content: `Book this rental on RentX (${params.id}).` }],
  }),
  component: ProductPage,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState<ProductFull | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [bookedRanges, setBookedRanges] = useState<{ from: Date; to: Date }[]>([]);
  const [range, setRange] = useState<DateRange | undefined>();
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data: p } = await supabase
        .from("products")
        .select("id,vendor_id,title,description,price_per_day,location,images,is_available,category:categories(name,slug)")
        .eq("id", id)
        .maybeSingle();
      setProduct(p as unknown as ProductFull);
      const { data: r } = await supabase.from("reviews").select("id,rating,comment,created_at").eq("product_id", id).order("created_at", { ascending: false });
      setReviews(r ?? []);
      const { data: b } = await supabase.from("bookings").select("start_date,end_date,status").eq("product_id", id).in("status", ["pending", "confirmed"]);
      setBookedRanges((b ?? []).map((x) => ({ from: new Date(x.start_date), to: new Date(x.end_date) })));
      setLoading(false);
    })();
  }, [id]);

  const days = useMemo(() => {
    if (!range?.from || !range?.to) return 0;
    const ms = range.to.getTime() - range.from.getTime();
    return Math.max(1, Math.round(ms / 86400000) + 1);
  }, [range]);
  const total = product ? days * Number(product.price_per_day) : 0;
  const avgRating = reviews.length ? reviews.reduce((a, b) => a + b.rating, 0) / reviews.length : 0;

  const handleBook = async () => {
    if (!user) {
      navigate({ to: "/auth", search: { redirect: `/products/${id}`, mode: "signin" } });
      return;
    }
    if (!product || !range?.from || !range?.to) {
      toast.error("Pick start and end dates");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("bookings").insert({
      product_id: product.id,
      customer_id: user.id,
      start_date: range.from.toISOString().slice(0, 10),
      end_date: range.to.toISOString().slice(0, 10),
      total_price: total,
    });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Booking requested! Check My bookings.");
    navigate({ to: "/bookings" });
  };

  if (loading) return <div className="container mx-auto px-4 py-12">Loading…</div>;
  if (!product) return <div className="container mx-auto px-4 py-12">Listing not found. <Link to="/browse" className="text-primary underline">Back</Link></div>;

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div>
          <div className="grid grid-cols-2 gap-3">
            {(product.images.length ? product.images : [""]).slice(0, 4).map((src, i) => (
              <div key={i} className={`overflow-hidden rounded-2xl bg-secondary ${i === 0 ? "col-span-2 aspect-[16/10]" : "aspect-square"}`}>
                {src ? <img src={src} alt={`${product.title} ${i + 1}`} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-muted-foreground">No image</div>}
              </div>
            ))}
          </div>

          <div className="mt-8">
            {product.category && <span className="text-xs uppercase tracking-widest text-muted-foreground">{product.category.name}</span>}
            <h1 className="mt-1 font-display text-4xl font-semibold">{product.title}</h1>
            <div className="mt-2 flex items-center gap-4 text-sm text-muted-foreground">
              {product.location && <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{product.location}</span>}
              {reviews.length > 0 && <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-primary text-primary" />{avgRating.toFixed(1)} ({reviews.length})</span>}
              <span className="flex items-center gap-1"><ShieldCheck className="h-4 w-4" /> Verified vendor</span>
            </div>
            <p className="mt-6 max-w-prose whitespace-pre-line text-muted-foreground">{product.description || "No description provided."}</p>
          </div>

          <div className="mt-12">
            <h2 className="font-display text-2xl font-semibold">Reviews</h2>
            {reviews.length === 0 ? (
              <p className="mt-2 text-muted-foreground">No reviews yet — be the first.</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {reviews.map((r) => (
                  <div key={r.id} className="rounded-2xl border border-border/60 bg-card p-4">
                    <div className="flex items-center gap-1 text-primary">
                      {Array.from({ length: r.rating }).map((_, i) => <Star key={i} className="h-4 w-4 fill-primary" />)}
                    </div>
                    <p className="mt-2 text-sm">{r.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-elev">
            <div className="flex items-baseline gap-1">
              <span className="font-display text-3xl font-semibold">${Number(product.price_per_day).toFixed(0)}</span>
              <span className="text-muted-foreground">/ day</span>
            </div>
            <div className="mt-4 rounded-2xl border border-border/60 p-2">
              <Calendar
                mode="range"
                selected={range}
                onSelect={setRange}
                numberOfMonths={1}
                disabled={[{ before: new Date() }, ...bookedRanges]}
                className="p-1 pointer-events-auto"
              />
            </div>
            {days > 0 && (
              <div className="mt-4 space-y-1 text-sm">
                <div className="flex justify-between text-muted-foreground"><span>${Number(product.price_per_day).toFixed(0)} × {days} day{days > 1 ? "s" : ""}</span><span>${total.toFixed(2)}</span></div>
                <div className="mt-2 flex justify-between border-t border-border pt-2 font-semibold"><span>Total</span><span>${total.toFixed(2)}</span></div>
              </div>
            )}
            <Button onClick={handleBook} disabled={busy || !product.is_available} className="mt-5 w-full rounded-full">
              {busy ? "Booking…" : product.is_available ? "Request to book" : "Not available"}
            </Button>
            <p className="mt-3 text-center text-xs text-muted-foreground">You won't be charged yet.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
