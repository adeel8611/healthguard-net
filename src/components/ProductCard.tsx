import { Link } from "@tanstack/react-router";
import { MapPin, Star } from "lucide-react";

export interface ProductSummary {
  id: string;
  title: string;
  price_per_day: number | string;
  location: string | null;
  images: string[] | null;
  category?: { name: string; slug: string } | null;
  isAnonymous?: boolean;
}

export function ProductCard({ p }: { p: ProductSummary }) {
  const img = p.images?.[0];
  return (
    <Link
      to="/products/$id"
      params={{ id: p.id }}
      className="group block overflow-hidden rounded-2xl border border-border/60 bg-card shadow-soft transition-all hover:-translate-y-1 hover:shadow-elev"
    >
      <div className="aspect-[4/5] overflow-hidden bg-secondary">
        {img ? (
          <img
            src={img}
            alt={p.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">No image</div>
        )}
      </div>
      <div className="space-y-1.5 p-4">
        {p.category && (
          <span className="text-xs uppercase tracking-wider text-muted-foreground">{p.category.name}</span>
        )}
        <h3 className="line-clamp-1 font-display text-base font-medium">{p.title}</h3>
        <div className="flex items-center justify-between text-sm">
          {p.isAnonymous ? (
            <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full">Free Upload</span>
          ) : (
            <span className="font-semibold">${Number(p.price_per_day).toFixed(0)}<span className="text-muted-foreground font-normal">/day</span></span>
          )}
          {p.location && (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />{p.location}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
