import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Calendar, Stethoscope, UserPlus, X, Save } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

export const Route = createFileRoute("/doctor")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth/login" });
  },
  component: DoctorDashboard,
});

function DoctorDashboard() {
  const { user, roles } = useAuth();
  const [appts, setAppts] = useState<{ id: string; scheduled_at: string; reason: string | null; status: string }[]>([]);
  const [hasProfile, setHasProfile] = useState<boolean | null>(null);
  const [showSetup, setShowSetup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    specialization: "",
    bio: "",
    experience_years: "",
    consultation_fee: "",
    location: "",
  });

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const { data: doc } = await supabase.from("doctors").select("id").eq("user_id", user.id).maybeSingle();
      setHasProfile(!!doc);
      if (doc) {
        const { data } = await supabase.from("appointments").select("id, scheduled_at, reason, status").eq("doctor_id", doc.id).order("scheduled_at");
        setAppts(data ?? []);
      }
    })();
  }, [user]);

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setLoading(true);
    const { error } = await supabase.from("doctors").insert({
      user_id: user.id,
      specialization: formData.specialization,
      bio: formData.bio || null,
      experience_years: parseInt(formData.experience_years) || 0,
      consultation_fee: parseFloat(formData.consultation_fee) || 0,
      location: formData.location || null,
    });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Profile created! You'll now appear in search results.");
      setShowSetup(false);
      setHasProfile(true);
      window.location.reload();
    }
    setLoading(false);
  };

  if (!roles.includes("doctor")) {
    return <div className="p-8 text-center">Doctor access required.</div>;
  }

  if (hasProfile === null) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-md">
        <div className="bg-gradient-mint text-accent-foreground px-6 pt-10 pb-8 rounded-b-[2rem]">
          <Link to="/app" className="inline-flex items-center gap-1 text-sm font-semibold mb-3"><ArrowLeft size={14} /> Back</Link>
          <div className="flex items-center gap-2 mb-1"><Stethoscope size={18} /><span className="text-xs font-bold uppercase">Doctor</span></div>
          <h1 className="font-display font-extrabold text-2xl">Your appointments</h1>
        </div>
        <div className="px-6 py-4 space-y-2">
          {!hasProfile ? (
            <div className="text-center py-12 bg-muted/40 rounded-2xl">
              <UserPlus size={48} className="mx-auto mb-4 text-primary" />
              <h3 className="font-bold text-lg mb-2">Complete Your Profile</h3>
              <p className="text-sm text-muted-foreground mb-4">Fill in your details to appear in patient search.</p>
              <button onClick={() => setShowSetup(true)} className="inline-block bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-xl">
                Setup Profile
              </button>
            </div>
          ) : appts.length === 0 ? (
            <div className="text-center py-12 text-sm text-muted-foreground bg-muted/40 rounded-2xl">No appointments yet. Check back later!</div>
          ) : (
            appts.map((a) => (
              <div key={a.id} className="bg-card p-4 rounded-2xl shadow-card flex items-center gap-3">
                <Calendar size={18} className="text-primary" />
                <div className="flex-1">
                  <div className="font-semibold text-sm">{new Date(a.scheduled_at).toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">{a.reason || "—"}</div>
                </div>
                <span className="text-[10px] uppercase font-bold bg-primary-soft text-primary px-2 py-1 rounded-full">{a.status}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {showSetup && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-center justify-center p-4" onClick={() => setShowSetup(false)}>
          <div className="bg-card w-full max-w-md rounded-3xl p-6 max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-xl">Complete Your Profile</h2>
              <button onClick={() => setShowSetup(false)} className="p-2 hover:bg-muted rounded-full transition">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSetupSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Specialization *</label>
                <input required value={formData.specialization} onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                  placeholder="e.g. Cardiologist, Dermatologist"
                  className="w-full mt-1 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Experience (years)</label>
                <input type="number" min="0" value={formData.experience_years} onChange={(e) => setFormData({ ...formData, experience_years: e.target.value })}
                  placeholder="e.g. 5"
                  className="w-full mt-1 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Consultation Fee ($)</label>
                <input type="number" min="0" step="0.01" value={formData.consultation_fee} onChange={(e) => setFormData({ ...formData, consultation_fee: e.target.value })}
                  placeholder="e.g. 50"
                  className="w-full mt-1 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Location</label>
                <input value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="e.g. New York, NY"
                  className="w-full mt-1 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:outline-none" />
              </div>
              <div>
                <label className="text-xs font-semibold uppercase text-muted-foreground">Bio</label>
                <textarea value={formData.bio} onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  placeholder="Tell patients about your qualifications and approach..."
                  rows={4}
                  className="w-full mt-1 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:outline-none resize-none" />
              </div>
              <button type="submit" disabled={loading} className="w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 disabled:opacity-50">
                <Save size={18} /> {loading ? "Saving..." : "Create Profile"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
