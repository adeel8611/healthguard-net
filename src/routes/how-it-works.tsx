import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, CalendarCheck, Truck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({ meta: [{ title: "How it works — RentX" }] }),
  component: HowPage,
});

const steps = [
  { icon: Search, title: "Discover", body: "Browse curated rentals across dresses, cars, accessories and more." },
  { icon: CalendarCheck, title: "Book the dates", body: "Pick start and end dates — pricing is calculated for you." },
  { icon: Truck, title: "Pick up or delivery", body: "Coordinate with the owner. Many vendors offer delivery." },
  { icon: Star, title: "Enjoy & return", body: "Use the item, return it on time, and leave a review." },
];

function HowPage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <div className="max-w-2xl">
        <h1 className="font-display text-5xl font-semibold">How RentX works</h1>
        <p className="mt-3 text-lg text-muted-foreground">Renting should feel as easy as buying. Here's the flow.</p>
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <div key={s.title} className="rounded-2xl border border-border/60 bg-card p-6 shadow-soft">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-clay-gradient text-primary-foreground">
              <s.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 text-xs uppercase tracking-widest text-muted-foreground">Step {i + 1}</div>
            <div className="mt-1 font-display text-xl font-semibold">{s.title}</div>
            <p className="mt-2 text-sm text-muted-foreground">{s.body}</p>
          </div>
        ))}
      </div>
      <div className="mt-12 flex gap-3">
        <Link to="/browse"><Button size="lg" className="rounded-full">Browse rentals</Button></Link>
        <Link to="/become-vendor"><Button size="lg" variant="outline" className="rounded-full">Become a vendor</Button></Link>
      </div>
    </div>
  );
}
