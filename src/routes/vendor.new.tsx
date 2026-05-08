import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { z } from "zod";
import { Upload, X } from "lucide-react";

export const Route = createFileRoute("/vendor/new")({
  validateSearch: (s: Record<string, unknown>): { category?: string } => ({
    category: typeof s.category === "string" ? s.category : undefined,
  }),
  head: () => ({ meta: [{ title: "List your item — RentX" }] }),
  component: NewListing,
});

const schema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().max(2000).optional(),
  price: z.number().positive().max(100000),
  location: z.string().trim().max(120).optional(),
  category_id: z.string().uuid(),
});

function NewListing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { category: prefSlug } = Route.useSearch();
  const [cats, setCats] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [location, setLocation] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [images, setImages] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.from("categories").select("id,name,slug").then(({ data }) => {
      const list = data ?? [];
      setCats(list);
      if (prefSlug && !categoryId) {
        const match = list.find((c) => c.slug === prefSlug);
        if (match) setCategoryId(match.id);
      }
    });
  }, [prefSlug, categoryId]);

  const upload = async (files: FileList | null) => {
    if (!files) return;
    const uploaded: string[] = [];
    const folder = user?.id ?? "anonymous";
    for (const file of Array.from(files)) {
      const path = `${folder}/${crypto.randomUUID()}-${file.name}`;
      const { error } = await supabase.storage.from("product-images").upload(path, file);
      if (error) {
        toast.error(error.message);
        continue;
      }
      const { data } = supabase.storage.from("product-images").getPublicUrl(path);
      uploaded.push(data.publicUrl);
    }
    setImages((prev) => [...prev, ...uploaded]);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({
      title, description: description || undefined, price: Number(price), location: location || undefined, category_id: categoryId,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0].message);
      return;
    }
    setBusy(true);
    const { data, error } = await supabase.from("products").insert({
      vendor_id: user?.id ?? null,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      price_per_day: parsed.data.price,
      location: parsed.data.location ?? null,
      category_id: parsed.data.category_id,
      images,
    }).select("id").single();
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Listing published!");
    navigate({ to: "/products/$id", params: { id: data.id } });
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <h1 className="font-display text-4xl font-semibold">List your item</h1>
      <p className="text-muted-foreground">Anyone can list — no account required.</p>
      <form onSubmit={submit} className="mt-8 space-y-5 rounded-3xl border border-border/60 bg-card p-6 shadow-soft">
        <div className="space-y-2">
          <Label htmlFor="title">Title</Label>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Cream silk wedding gown" required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="cat">Category</Label>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger id="cat"><SelectValue placeholder="Choose a category" /></SelectTrigger>
            <SelectContent>
              {cats.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="price">Price per day ($)</Label>
            <Input id="price" type="number" min={0} step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="loc">Location</Label>
            <Input id="loc" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City" />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="desc">Description</Label>
          <Textarea id="desc" rows={5} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Sizing, condition, what's included…" />
        </div>
        <div className="space-y-2">
          <Label>Photos</Label>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-border bg-secondary/40 px-4 py-6 text-sm text-muted-foreground transition-colors hover:bg-secondary">
            <Upload className="h-4 w-4" /> Click to upload images
            <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => upload(e.target.files)} />
          </label>
          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {images.map((src, i) => (
                <div key={src} className="group relative aspect-square overflow-hidden rounded-xl bg-secondary">
                  <img src={src} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setImages(images.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-background/80 p-1 opacity-0 group-hover:opacity-100">
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        <Button type="submit" disabled={busy} className="w-full rounded-full">{busy ? "Publishing…" : "Publish listing"}</Button>
      </form>
    </div>
  );
}
