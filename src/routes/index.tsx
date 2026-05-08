import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, type ProductSummary } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Car, Gem, Camera, ShieldCheck, CalendarCheck, Wallet } from "lucide-react";
import heroImg from "@/assets/hero.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "RentX — A marketplace for everything rentable" },
      { name: "description", content: "Rent dresses, cars, accessories, and more. Browse curated rentals or list your own with RentX." },
    ],
  }),
  component: Index,
});

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  dresses: Sparkles,
  cars: Car,
  accessories: Gem,
  electronics: Camera,
};

function Index() {
  const [featured, setFeatured] = useState<ProductSummary[]>([]);
  const [cats, setCats] = useState<{ id: string; slug: string; name: string; description: string | null }[]>([]);

  useEffect(() => {
    supabase
      .from("products")
      .select("id,title,price_per_day,location,images,category:categories(name,slug)")
      .eq("is_approved", true)
      .order("created_at", { ascending: false })
      .limit(8)
      .then(({ data }) => setFeatured((data as unknown as ProductSummary[]) ?? []));
    supabase.from("categories").select("id,slug,name,description").then(({ data }) => setCats(data ?? []));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto grid gap-12 px-4 pb-20 pt-12 md:grid-cols-2 md:items-center md:pt-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border/80 bg-secondary/60 px-3 py-1 text-xs uppercase tracking-widest text-muted-foreground">
              <Sparkles className="h-3 w-3" /> A new way to rent
            </span>
            <h1 className="mt-5 font-display text-5xl font-semibold leading-[1.05] text-balance md:text-7xl">
              Rent the moment.<br />
              <span className="italic text-primary">Skip the closet.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-muted-foreground">
              Dresses, cars, jewelry, cameras — RentX is one home for everything you need for that next big occasion.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/browse">
                <Button size="lg" className="rounded-full px-7">
                  Start browsing <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link to="/become-vendor">
                <Button size="lg" variant="outline" className="rounded-full px-7">List your item</Button>
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Verified owners</span>
              <span className="flex items-center gap-2"><CalendarCheck className="h-4 w-4 text-primary" /> Real-time availability</span>
              <span className="flex items-center gap-2"><Wallet className="h-4 w-4 text-primary" /> Transparent pricing</span>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 rounded-[2rem] bg-warm-gradient blur-2xl opacity-70" />
            <img
              src={heroImg}
              alt="A wedding dress, vintage car and designer handbag in warm light"
              width={1600}
              height={1024}
              className="relative aspect-[4/5] w-full rounded-[2rem] object-cover shadow-elev"
            />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-display text-3xl font-semibold md:text-4xl">Browse by category</h2>
            <p className="mt-1 text-muted-foreground">Hand-picked rentals across the moments that matter.</p>
          </div>
          <Link to="/categories" className="hidden text-sm text-primary underline-offset-4 hover:underline md:block">All categories →</Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cats.map((c) => {
            const Icon = ICONS[c.slug] ?? Sparkles;
            return (
              <div
                key={c.id}
                className="group relative flex h-52 flex-col justify-between overflow-hidden rounded-2xl border border-border/60 bg-card p-5 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elev"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="font-display text-xl font-semibold">{c.name}</div>
                  <div className="mt-1 line-clamp-2 text-sm text-muted-foreground">{c.description}</div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link
                      to="/browse"
                      search={{ category: c.slug, q: undefined, max: undefined }}
                      className="rounded-full bg-secondary px-3 py-1 text-xs font-medium hover:bg-primary hover:text-primary-foreground"
                    >
                      Browse
                    </Link>
                    <Link
                      to="/vendor/new"
                      search={{ category: c.slug }}
                      className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground hover:opacity-90"
                    >
                      List your item
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured */}
      <section className="container mx-auto px-4 py-12">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl font-semibold md:text-4xl">Just listed</h2>
          <Link to="/browse" className="text-sm text-primary underline-offset-4 hover:underline">View all →</Link>
        </div>
        {featured.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center">
            <p className="font-display text-lg">No listings yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Be among the first vendors on RentX.</p>
            <Link to="/become-vendor"><Button className="mt-4 rounded-full">List your item</Button></Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="container mx-auto px-4 py-16">
        <div className="relative overflow-hidden rounded-3xl bg-clay-gradient p-10 text-primary-foreground md:p-16">
          <div className="max-w-xl">
            <h3 className="font-display text-3xl font-semibold md:text-5xl">Have something worth renting?</h3>
            <p className="mt-3 text-primary-foreground/80">Earn from items you already own — couture, cars, cameras. List in minutes, get bookings the same day.</p>
            <Link to="/become-vendor"><Button size="lg" variant="secondary" className="mt-6 rounded-full">Start earning</Button></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
