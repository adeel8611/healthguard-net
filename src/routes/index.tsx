import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { Heart, Pill, Stethoscope, FileText, Sparkles, Bell, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/app/Logo";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (data.session) throw redirect({ to: "/app" });
  },
  component: Landing,
  head: () => ({
    meta: [
      { title: "health Care — Your friendly health companion" },
      { name: "description", content: "Medicines, lab reports, doctors, and symptom checking — warm and easy." },
    ],
  }),
});

function Feature({ icon: Icon, title, desc, tone }: { icon: typeof Heart; title: string; desc: string; tone: "warm" | "mint" | "soft" }) {
  const bg = tone === "warm" ? "bg-gradient-warm text-primary-foreground" : tone === "mint" ? "bg-gradient-mint text-accent-foreground" : "bg-card";
  return (
    <div className={`${bg} rounded-3xl p-5 shadow-card`}>
      <div className="bg-background/30 backdrop-blur w-11 h-11 rounded-2xl flex items-center justify-center mb-3">
        <Icon size={22} />
      </div>
      <h3 className="font-display font-bold text-base mb-1">{title}</h3>
      <p className="text-sm opacity-90 leading-snug">{desc}</p>
    </div>
  );
}

function Landing() {
  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-md flex flex-col">
        {/* Hero */}
        <header className="relative px-6 pt-8 pb-10 bg-gradient-soft rounded-b-[2.5rem] overflow-hidden">
          <div className="absolute -top-10 -right-10 w-48 h-48 bg-gradient-warm rounded-full opacity-30 blur-2xl" />
          <div className="absolute top-20 -left-12 w-40 h-40 bg-gradient-mint rounded-full opacity-30 blur-2xl" />

          <div className="relative flex justify-between items-center mb-12">
            <Logo />
            <Link to="/auth/login" className="text-sm font-medium text-foreground/80 hover:text-primary">
              Sign in
            </Link>
          </div>

          <div className="relative">
            <div className="inline-flex items-center gap-1.5 bg-card/80 backdrop-blur px-3 py-1.5 rounded-full text-xs font-medium text-primary mb-4">
              <Sparkles size={12} /> AI-powered health companion
            </div>
            <h1 className="font-display font-extrabold text-4xl leading-[1.1] tracking-tight mb-4">
              Health that feels like a <span className="text-primary">warm hug</span>.
            </h1>
            <p className="text-base text-muted-foreground leading-relaxed mb-7">
              Track medicines, store lab reports, find doctors and check symptoms — all in one cozy place.
            </p>
            <div className="flex gap-3">
              <Link
                to="/auth/signup"
                className="flex-1 bg-primary text-primary-foreground font-semibold py-3.5 rounded-2xl text-center shadow-glow hover:opacity-95 transition"
              >
                Get started
              </Link>
              <Link
                to="/auth/login"
                className="flex-1 bg-card text-foreground font-semibold py-3.5 rounded-2xl text-center border border-border"
              >
                I have an account
              </Link>
            </div>
          </div>
        </header>

        {/* Features */}
        <section className="px-6 py-8 grid grid-cols-2 gap-3">
          <Feature icon={Pill} title="Medicines" desc="Search, save & set reminders." tone="warm" />
          <Feature icon={Stethoscope} title="Doctors" desc="Find & book appointments." tone="mint" />
          <Feature icon={FileText} title="Lab Reports" desc="Securely stored, always handy." tone="soft" />
          <Feature icon={Sparkles} title="Symptom AI" desc="Quick guidance, anytime." tone="soft" />
          <Feature icon={Bell} title="Reminders" desc="Never miss a dose." tone="soft" />
          <Feature icon={ShieldCheck} title="Private" desc="Your data, your control." tone="soft" />
        </section>

        <footer className="px-6 py-8 text-center text-xs text-muted-foreground">
          Not a substitute for professional medical advice.
        </footer>
      </div>
    </div>
  );
}
