import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, Heart, ChevronRight, Pill, ShoppingCart } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { toast } from "sonner";

type Med = { id: string; name: string; generic_name: string | null; category: string | null; usage: string | null; dosage: string | null; side_effects: string | null; precautions: string | null; price?: number };

export const Route = createFileRoute("/app/medicines")({ component: Medicines });

function Medicines() {
  const { user } = useAuth();
  const { addToCart, cartCount } = useCart();
  const [q, setQ] = useState("");
  const [meds, setMeds] = useState<Med[]>([]);
  const [favs, setFavs] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<Med | null>(null);

  const load = async () => {
    let query = supabase.from("medicines").select("*").order("name").limit(50);
    if (q.trim()) query = query.ilike("name", `%${q.trim()}%`);
    const { data } = await query;
    setMeds((data as Med[]) ?? []);
  };

  useEffect(() => { void load(); }, [q]);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const { data } = await supabase.from("medicine_favorites").select("medicine_id").eq("user_id", user.id);
      setFavs(new Set((data ?? []).map((d: { medicine_id: string }) => d.medicine_id)));
    })();
  }, [user]);

  const toggleFav = async (id: string) => {
    if (!user) return;
    if (favs.has(id)) {
      await supabase.from("medicine_favorites").delete().eq("user_id", user.id).eq("medicine_id", id);
      const next = new Set(favs); next.delete(id); setFavs(next);
    } else {
      await supabase.from("medicine_favorites").insert({ user_id: user.id, medicine_id: id });
      setFavs(new Set(favs).add(id));
      toast.success("Saved to favorites");
    }
  };

  return (
    <div>
      <div className="bg-gradient-soft px-6 pt-10 pb-6 rounded-b-[2rem]">
        <h1 className="font-display font-extrabold text-2xl mb-3">Medicines</h1>
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name..."
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-card border border-border focus:border-primary focus:outline-none"
          />
        </div>
      </div>

      <div className="px-6 py-4 space-y-2">
        {meds.length === 0 && <div className="text-center text-muted-foreground text-sm py-12">No medicines found.</div>}
        {meds.map((m) => (
          <button key={m.id} onClick={() => setOpen(m)} className="w-full bg-card p-4 rounded-2xl shadow-card flex items-center gap-3 text-left">
            <div className="bg-primary-soft text-primary w-11 h-11 rounded-xl flex items-center justify-center">
              <Pill size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{m.name}</div>
              <div className="text-xs text-muted-foreground truncate">{m.generic_name} · {m.category}</div>
              {m.price && <div className="text-sm font-bold text-primary mt-1">${m.price.toFixed(2)}</div>}
            </div>
            <button onClick={(e) => { e.stopPropagation(); void toggleFav(m.id); }}
              className="p-2 rounded-full hover:bg-primary-soft transition">
              <Heart size={18} className={favs.has(m.id) ? "fill-primary text-primary" : "text-muted-foreground"} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                addToCart({
                  id: m.id,
                  name: m.name,
                  generic_name: m.generic_name,
                  category: m.category,
                  price: m.price,
                });
                toast.success(`${m.name} added to cart`);
              }}
              className="p-2 rounded-full bg-primary/10 hover:bg-primary/20 transition"
            >
              <ShoppingCart size={18} className="text-primary" />
            </button>
            <ChevronRight size={18} className="text-muted-foreground" />
          </button>
        ))}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-end justify-center" onClick={() => setOpen(null)}>
          <div className="bg-card w-full max-w-md rounded-t-3xl p-6 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="w-10 h-1.5 bg-border rounded-full mx-auto mb-4" />
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <h2 className="font-display font-bold text-xl">{open.name}</h2>
                <div className="text-sm text-muted-foreground">{open.generic_name} · {open.category}</div>
                {open.price && <div className="text-lg font-bold text-primary mt-1">${open.price.toFixed(2)}</div>}
              </div>
              <button onClick={() => void toggleFav(open.id)} className="p-2 rounded-full bg-primary-soft">
                <Heart size={18} className={favs.has(open.id) ? "fill-primary text-primary" : "text-primary"} />
              </button>
            </div>
            <Detail label="Usage" value={open.usage} />
            <Detail label="Dosage" value={open.dosage} />
            <Detail label="Side effects" value={open.side_effects} />
            <Detail label="Precautions" value={open.precautions} />
            <button
              onClick={() => {
                addToCart({
                  id: open.id,
                  name: open.name,
                  generic_name: open.generic_name,
                  category: open.category,
                  price: open.price,
                });
                toast.success(`${open.name} added to cart`);
              }}
              className="w-full bg-gradient-mint text-accent-foreground font-semibold py-3 rounded-2xl mt-3 flex items-center justify-center gap-2"
            >
              <ShoppingCart size={18} />
              Add to Cart
            </button>
            <button onClick={() => setOpen(null)} className="w-full bg-card text-foreground font-semibold py-3 rounded-2xl mt-2 border border-border">Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="mb-3">
      <div className="text-xs uppercase tracking-wide font-bold text-primary mb-1">{label}</div>
      <p className="text-sm text-foreground/90 leading-relaxed">{value}</p>
    </div>
  );
}
