import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Search, Star, MapPin, Calendar } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

type Doc = { id: string; user_id: string; specialization: string; bio: string | null; experience_years: number; consultation_fee: number; location: string | null; rating: number; profiles: { full_name: string | null; avatar_url: string | null } | null };

export const Route = createFileRoute("/app/doctors")({ component: Doctors });

function Doctors() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [docs, setDocs] = useState<Doc[]>([]);
  const [book, setBook] = useState<Doc | null>(null);
  const [when, setWhen] = useState("");
  const [reason, setReason] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        let query = supabase.from("doctors").select("*").order("rating", { ascending: false }).limit(50);
        if (q.trim()) query = query.ilike("specialization", `%${q.trim()}%`);
        const { data: doctorsData, error: doctorsError } = await query;

        if (doctorsError) {
          console.error("Error fetching doctors:", doctorsError);
          setDocs([]);
          return;
        }

        if (!doctorsData || doctorsData.length === 0) {
          setDocs([]);
          return;
        }

        const userIds = doctorsData.map(d => d.user_id);
        const { data: profilesData } = await supabase.from("profiles").select("id, full_name, avatar_url").in("id", userIds);

        const profileMap = new Map(profilesData?.map(p => [p.id, p]) || []);

        const docsWithProfiles = doctorsData.map(doc => ({
          ...doc,
          profiles: profileMap.get(doc.user_id) || null
        }));

        setDocs(docsWithProfiles as Doc[]);
      } catch (error) {
        console.error("Error in doctor fetch:", error);
        setDocs([]);
      }
    })();
  }, [q]);

  const submitBook = async () => {
    if (!user || !book || !when) return;
    const { error } = await supabase.from("appointments").insert({
      patient_id: user.id, doctor_id: book.id, scheduled_at: new Date(when).toISOString(), reason: reason.slice(0, 500), status: "pending",
    });
    if (error) { toast.error(error.message); return; }
    toast.success("Appointment requested!");
    setBook(null); setWhen(""); setReason("");
  };

  return (
    <div>
      <div className="bg-gradient-soft px-6 pt-10 pb-6 rounded-b-[2rem]">
        <h1 className="font-display font-extrabold text-2xl mb-3">Find a doctor</h1>
        <div className="relative">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Specialization..."
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl bg-card border border-border focus:border-primary focus:outline-none" />
        </div>
      </div>

      <div className="px-6 py-4 space-y-3">
        {docs.length === 0 && (
          <div className="text-center text-muted-foreground text-sm py-12 bg-muted/50 rounded-2xl">
            No doctors registered yet. Sign up as a doctor to appear here.
          </div>
        )}
        {docs.map((d) => (
          <div key={d.id} className="bg-card p-4 rounded-2xl shadow-card">
            <div className="flex items-start gap-3">
              <div className="w-14 h-14 rounded-2xl bg-gradient-warm flex items-center justify-center text-primary-foreground font-bold text-lg">
                {d.profiles?.full_name?.[0] || "Dr"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{d.profiles?.full_name ?? "Doctor"}</div>
                <div className="text-xs text-muted-foreground">{d.specialization} · {d.experience_years}y exp</div>
                <div className="flex items-center gap-3 mt-2 text-xs">
                  <span className="flex items-center gap-1"><Star size={12} className="fill-warning text-warning" />{d.rating || "—"}</span>
                  {d.location && <span className="flex items-center gap-1 text-muted-foreground"><MapPin size={12} />{d.location}</span>}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-muted-foreground">Fee</div>
                <div className="font-bold">${d.consultation_fee}</div>
              </div>
            </div>
            {d.bio && <p className="text-xs text-muted-foreground mt-3">{d.bio}</p>}
            <button onClick={() => setBook(d)} className="w-full mt-3 bg-primary text-primary-foreground font-semibold py-3 rounded-xl flex items-center justify-center gap-2">
              <Calendar size={16} /> Book appointment
            </button>
          </div>
        ))}
      </div>

      {book && (
        <div className="fixed inset-0 z-50 bg-foreground/40 flex items-end" onClick={() => setBook(null)}>
          <div className="bg-card w-full max-w-md mx-auto rounded-t-3xl p-6" onClick={(e) => e.stopPropagation()}>
            <div className="w-10 h-1.5 bg-border rounded-full mx-auto mb-4" />
            <h2 className="font-display font-bold text-xl mb-1">Book with {book.profiles?.full_name}</h2>
            <p className="text-sm text-muted-foreground mb-4">{book.specialization}</p>
            <label className="text-xs font-semibold">Date & time</label>
            <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)}
              className="w-full mt-1 mb-3 px-4 py-3 rounded-xl bg-background border border-border" />
            <label className="text-xs font-semibold">Reason (optional)</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={3}
              className="w-full mt-1 mb-4 px-4 py-3 rounded-xl bg-background border border-border" />
            <button onClick={submitBook} disabled={!when} className="w-full bg-primary text-primary-foreground font-semibold py-3.5 rounded-2xl disabled:opacity-50">Confirm</button>
          </div>
        </div>
      )}
    </div>
  );
}
