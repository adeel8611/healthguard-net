import { Link, useLocation } from "@tanstack/react-router";
import { Home, Pill, Stethoscope, FileText, User, ShoppingCart, BrainCircuit } from "lucide-react";
import type { ReactNode } from "react";
import { useCart } from "@/lib/cart-context";

const tabs = [
  { to: "/app", label: "Home", icon: Home, exact: true as const },
  { to: "/app/symptoms", label: "AI Check", icon: BrainCircuit, highlight: true as const },
  { to: "/app/medicines", label: "Meds", icon: Pill },
  { to: "/app/doctors", label: "Doctors", icon: Stethoscope },
  { to: "/app/profile", label: "Me", icon: User },
] as const;

export function MobileShell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const path = location.pathname;
  const { cartCount } = useCart();
  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-md flex flex-col min-h-screen relative">
        <main className="flex-1 pb-24">{children}</main>
        <nav className="fixed bottom-0 left-0 right-0 mx-auto max-w-md bg-card/95 backdrop-blur border-t border-border safe-bottom z-50">
          <ul className="grid grid-cols-5">
            {tabs.map((t) => {
              const active = t.exact ? path === t.to : path.startsWith(t.to);
              const Icon = t.icon;
              const isHighlight = t.highlight;
              return (
                <li key={t.to}>
                  <Link
                    to={t.to}
                    className={`flex flex-col items-center justify-center gap-1 py-3 transition-colors ${
                      active ? (isHighlight ? "text-medical-500" : "text-primary") : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <div className={`p-1.5 rounded-xl ${active ? (isHighlight ? "bg-medical-100" : "bg-primary-soft") : ""} relative ${isHighlight ? "ring-2 ring-medical-200 ring-offset-2" : ""}`}>
                      <Icon size={20} strokeWidth={active ? 2.5 : 2} />
                      {isHighlight && (
                        <span className="absolute -top-1 -right-1 bg-medical-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full animate-pulse">
                          AI
                        </span>
                      )}
                    </div>
                    <span className={`text-[10px] font-medium ${isHighlight ? "text-medical-600" : ""}`}>{t.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
}
