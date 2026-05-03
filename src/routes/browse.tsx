import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ProductCard, type ProductSummary } from "@/components/ProductCard";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface AnonymousUpload {
  id: string;
  category: string;
  description: string | null;
  files_metadata: Array<{ url: string; name: string }>;
  uploaded_at: string;
}

export const Route = createFileRoute("/browse")({
  validateSearch: (s: Record<string, unknown>): { category?: string; q?: string; max?: number } => ({
    category: typeof s.category === "string" ? s.category : undefined,
    q: typeof s.q === "string" ? s.q : undefined,
    max: typeof s.max === "string" ? Number(s.max) : undefined,
  }),
  head: () => ({ meta: [{ title: "Browse rentals — RentX" }] }),
  component: BrowsePage,
});

function BrowsePage() {
  const search = Route.useSearch();
  const [items, setItems] = useState<ProductSummary[]>([]);
  const [anonymousUploads, setAnonymousUploads] = useState<AnonymousUpload[]>([]);
  const [cats, setCats] = useState<{ slug: string; name: string }[]>([]);
  const [q, setQ] = useState(search.q ?? "");
  const [max, setMax] = useState(search.max ?? 0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.from("categories").select("slug,name").then(({ data }) => setCats(data ?? []));
  }, []);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      supabase
        .from("products")
        .select("id,title,price_per_day,location,images,category:categories(name,slug)")
        .eq("is_approved", true)
        .order("created_at", { ascending: false }),
      supabase
        .from("anonymous_uploads")
        .select("*")
        .order("uploaded_at", { ascending: false }),
    ]).then(([{ data: productsData }, { data: uploadsData }]) => {
      const rows = (productsData as unknown as ProductSummary[]) ?? [];
      const uploads = (uploadsData as AnonymousUpload[]) ?? [];

      // Apply filters
      let filteredProducts = rows;
      let filteredUploads = uploads;

      if (search.category) {
        filteredProducts = filteredProducts.filter((r) => r.category?.slug === search.category);
        filteredUploads = filteredUploads.filter((u) => u.category === search.category);
      }
      if (q) {
        filteredProducts = filteredProducts.filter((r) => r.title.toLowerCase().includes(q.toLowerCase()));
        filteredUploads = filteredUploads.filter((u) =>
          u.description?.toLowerCase().includes(q.toLowerCase()) ||
          u.files_metadata.some((f) => f.name.toLowerCase().includes(q.toLowerCase()))
        );
      }
      if (max > 0) {
        filteredProducts = filteredProducts.filter((r) => Number(r.price_per_day) <= max);
        // No price filter for anonymous uploads as they don't have prices
      }

      setItems(filteredProducts);
      setAnonymousUploads(filteredUploads);
      setLoading(false);
    });
  }, [search.category, q, max]);

  const heading = useMemo(() => {
    if (search.category) return cats.find((c) => c.slug === search.category)?.name ?? "Browse";
    return "All rentals";
  }, [search.category, cats]);

  // Map anonymous uploads to display format
  const anonymousItems = useMemo(() => {
    return anonymousUploads.map((upload) => ({
      id: upload.id,
      title: upload.description || `${upload.category.charAt(0).toUpperCase() + upload.category.slice(1)} Upload`,
      price_per_day: "0",
      location: "Community upload",
      images: upload.files_metadata.map((f) => f.url),
      category: { name: upload.category.charAt(0).toUpperCase() + upload.category.slice(1), slug: upload.category },
      isAnonymous: true,
    } as ProductSummary & { isAnonymous: boolean }));
  }, [anonymousUploads]);

  const allItems = [...items, ...anonymousItems];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl font-semibold">{heading}</h1>
          <p className="text-muted-foreground">{allItems.length} item{allItems.length === 1 ? "" : "s"} available</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/browse" className={`rounded-full border px-4 py-1.5 text-sm ${!search.category ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-secondary"}`}>All</Link>
          {cats.map((c) => (
            <Link
              key={c.slug}
              to="/browse"
              search={{ category: c.slug }}
              className={`rounded-full border px-4 py-1.5 text-sm ${search.category === c.slug ? "border-primary bg-primary text-primary-foreground" : "border-border hover:bg-secondary"}`}
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-6 grid gap-4 rounded-2xl border border-border/60 bg-card p-4 sm:grid-cols-2 md:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="q">Search</Label>
          <Input id="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Wedding dress, BMW…" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="max">Max price/day</Label>
          <Input id="max" type="number" min={0} value={max || ""} onChange={(e) => setMax(Number(e.target.value))} placeholder="Any" />
        </div>
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-secondary" />
            ))}
          </div>
        ) : allItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-muted-foreground">No rentals match your filters yet.</div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {allItems.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}
      </div>
    </div>
  );
}
