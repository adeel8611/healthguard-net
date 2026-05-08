import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { ArrowLeft, Stethoscope, Save } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

export const Route = createFileRoute("/doctor/setup")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/auth/login" });
  },
  component: DoctorSetup,
});

function DoctorSetup() {
  const { user, roles } = useAuth();
  const [formData, setFormData] = useState({
    specialization: "",
    bio: "",
    experience_years: "",
    consultation_fee: "",
    location: "",
  });
  const [loading, setLoading] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  useEffect(() => {
    if (!user) return;
    void (async () => {
      const { data } = await supabase.from("doctors").select("*").eq("user_id", user.id).maybeSingle();
      if (data) setHasProfile(true);
    })();
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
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
      setHasProfile(true);
    }
    setLoading(false);
  };

  if (hasProfile) {
    return (
      <div className="min-h-screen bg-background flex justify-center">
        <div className="w-full max-w-md p-6">
          <div className="bg-gradient-mint text-accent-foreground px-6 pt-10 pb-8 rounded-b-[2rem] text-center">
            <Stethoscope size={48} className="mx-auto mb-4" />
            <h1 className="font-display font-extrabold text-2xl">Profile Complete!</h1>
            <p className="text-sm opacity-80 mt-2">Your doctor profile is now visible to patients.</p>
          </div>
          <div className="mt-6 space-y-3">
            <Link to="/doctor" className="block w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-2xl text-center">
              Go to Dashboard
            </Link>
            <Link to="/app/doctors" className="block w-full bg-muted text-foreground font-semibold py-3.5 rounded-2xl text-center">
              View Your Profile in Search
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!roles.includes("doctor")) {
    return (
      <div className="min-h-screen bg-background flex justify-center items-center">
        <div className="w-full max-w-md p-6 text-center">
          <p className="text-muted-foreground">You need a doctor account to access this page.</p>
          <Link to="/app" className="inline-block mt-4 text-primary font-semibold">Go Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-md">
        <div className="bg-gradient-mint text-accent-foreground px-6 pt-10 pb-8 rounded-b-[2rem]">
          <Link to="/app" className="inline-flex items-center gap-1 text-sm font-semibold mb-3"><ArrowLeft size={14} /> Back</Link>
          <div className="flex items-center gap-2 mb-1"><Stethoscope size={18} /><span className="text-xs font-bold uppercase">Doctor</span></div>
          <h1 className="font-display font-extrabold text-2xl">Complete Your Profile</h1>
          <p className="text-sm opacity-80 mt-2">Fill in your details to appear in patient search.</p>
        </div>
        <form onSubmit={handleSubmit} className="px-6 py-6 space-y-4">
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
  );
}
