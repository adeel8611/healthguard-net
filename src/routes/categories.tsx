import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Sparkles, Car, Gem, Camera, Upload } from "lucide-react";

export const Route = createFileRoute("/categories")({
  head: () => ({ meta: [{ title: "Categories — RentX" }] }),
  component: CategoriesPage,
});

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  dresses: Sparkles,
  cars: Car,
  accessories: Gem,
  electronics: Camera,
};

function CategoriesPage() {
  const [cats, setCats] = useState<{ id: string; slug: string; name: string; description: string | null }[]>([]);
  useEffect(() => {
    supabase.from("categories").select("id,slug,name,description").then(({ data }) => setCats(data ?? []));
  }, []);

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-display text-4xl font-semibold">All categories</h1>
      <p className="text-muted-foreground">Find the right rental for every occasion.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cats.map((c) => {
          const Icon = ICONS[c.slug] ?? Sparkles;
          return (
            <div
              key={c.id}
              className="group flex h-56 flex-col justify-between overflow-hidden rounded-2xl border border-border/60 bg-card p-5 shadow-soft transition-all hover:-translate-y-1 hover:shadow-elev"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary group-hover:bg-primary group-hover:text-primary-foreground">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-xl font-semibold">{c.name}</div>
                <div className="mt-1 text-sm text-muted-foreground line-clamp-2">{c.description}</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    to="/browse"
                    search={{ category: c.slug, q: undefined, max: undefined }}
                    className="rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground hover:bg-primary hover:text-primary-foreground"
                  >
                    Browse
                  </Link>
                  <Link
                    to="/upload"
                    search={{ category: c.slug === 'dresses' ? 'dresses' : c.slug === 'cars' ? 'cars' : c.slug === 'accessories' ? 'accessories' : undefined }}
                    className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-900 hover:bg-emerald-200 flex items-center gap-1"
                  >
                    <Upload className="h-3 w-3" /> Share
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
    </div>
  );
}
