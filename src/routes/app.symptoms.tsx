import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, AlertTriangle, CheckCircle2, Stethoscope, PieChart as PieChartIcon, ThermometerSun, Activity, BrainCircuit, FileText } from "lucide-react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export const Route = createFileRoute("/app/symptoms")({ component: SymptomChecker });

// Complete AI-Medico style disease data
const diseaseData = {
  fever: {
    name: "Fever",
    urgency: "moderate",
    summary: "Your symptoms suggest a viral infection. Rest and hydration are important.",
    symptoms: [
      { name: "High Temperature", value: 40, color: "#FF6B6B" },
      { name: "Body Aches", value: 30, color: "#4ECDC4" },
      { name: "Fatigue", value: 30, color: "#45B7D1" },
    ],
    treatments: [
      { name: "Rest", effectiveness: 90, color: "#FF6B6B" },
      { name: "Hydration", effectiveness: 85, color: "#4ECDC4" },
      { name: "Medication", effectiveness: 75, color: "#45B7D1" },
      { name: "Cold Compress", effectiveness: 65, color: "#96CEB4" },
    ],
    possible_conditions: [
      { name: "Viral Fever", likelihood: "high", description: "Common viral infection causing elevated body temperature" },
      { name: "Bacterial Infection", likelihood: "medium", description: "May require antibiotics if persistent" },
    ],
    advice: ["Get plenty of rest", "Stay hydrated with water and electrolytes", "Take over-the-counter fever reducers", "Monitor temperature regularly", "Seek medical help if fever exceeds 103°F"],
    see_doctor: true,
    disclaimer: "This analysis is for educational purposes only and should not replace professional medical advice."
  },
  cold: {
    name: "Common Cold",
    urgency: "low",
    summary: "Your symptoms are consistent with a common cold. Most cases resolve within 7-10 days.",
    symptoms: [
      { name: "Runny Nose", value: 35, color: "#9b87f5" },
      { name: "Sore Throat", value: 35, color: "#7E69AB" },
      { name: "Cough", value: 30, color: "#D6BCFA" },
    ],
    treatments: [
      { name: "Rest", effectiveness: 85, color: "#9b87f5" },
      { name: "Hydration", effectiveness: 80, color: "#7E69AB" },
      { name: "Vitamin C", effectiveness: 70, color: "#D6BCFA" },
      { name: "Steam Inhalation", effectiveness: 60, color: "#8E9196" },
    ],
    possible_conditions: [
      { name: "Common Cold", likelihood: "high", description: "Viral infection of upper respiratory tract" },
      { name: "Seasonal Allergies", likelihood: "medium", description: "Allergic reaction to environmental triggers" },
    ],
    advice: ["Rest and stay hydrated", "Use saline nasal spray", "Gargle with warm salt water", "Take over-the-counter cold medications", "Use a humidifier"],
    see_doctor: false,
    disclaimer: "This analysis is for educational purposes only and should not replace professional medical advice."
  },
  headache: {
    name: "Migraine",
    urgency: "moderate",
    summary: "Your symptoms suggest a migraine or tension headache. Identify triggers and manage stress.",
    symptoms: [
      { name: "Head Pain", value: 45, color: "#FF9F1C" },
      { name: "Sensitivity", value: 30, color: "#E71D36" },
      { name: "Nausea", value: 25, color: "#2EC4B6" },
    ],
    treatments: [
      { name: "Dark Room", effectiveness: 80, color: "#FF9F1C" },
      { name: "Pain Relief", effectiveness: 75, color: "#E71D36" },
      { name: "Hydration", effectiveness: 70, color: "#2EC4B6" },
      { name: "Rest", effectiveness: 65, color: "#011627" },
    ],
    possible_conditions: [
      { name: "Migraine", likelihood: "high", description: "Severe headache often with sensitivity to light and sound" },
      { name: "Tension Headache", likelihood: "medium", description: "Common headache caused by muscle tension" },
    ],
    advice: ["Rest in a dark, quiet room", "Apply cold or warm compresses", "Stay hydrated", "Take over-the-counter pain medication", "Identify and avoid triggers"],
    see_doctor: true,
    disclaimer: "This analysis is for educational purposes only and should not replace professional medical advice."
  },
  stomach: {
    name: "Digestive Issues",
    urgency: "moderate",
    summary: "Your symptoms suggest digestive discomfort. Monitor your diet and stay hydrated.",
    symptoms: [
      { name: "Nausea", value: 40, color: "#F7B731" },
      { name: "Stomach Pain", value: 35, color: "#20BF6B" },
      { name: "Bloating", value: 25, color: "#EB3B5A" },
    ],
    treatments: [
      { name: "Hydration", effectiveness: 90, color: "#F7B731" },
      { name: "BRAT Diet", effectiveness: 85, color: "#20BF6B" },
      { name: "Rest", effectiveness: 75, color: "#EB3B5A" },
      { name: "Ginger Tea", effectiveness: 70, color: "#3867D6" },
    ],
    possible_conditions: [
      { name: "Gastritis", likelihood: "high", description: "Inflammation of the stomach lining" },
      { name: "Food Intolerance", likelihood: "medium", description: "Reaction to specific foods" },
    ],
    advice: ["Stay hydrated with clear fluids", "Follow the BRAT diet (Bananas, Rice, Applesauce, Toast)", "Avoid spicy and fatty foods", "Get plenty of rest", "Consult a doctor if symptoms persist"],
    see_doctor: true,
    disclaimer: "This analysis is for educational purposes only and should not replace professional medical advice."
  }
};

function SymptomChecker() {
  const [symptoms, setSymptoms] = useState("");
  const [age, setAge] = useState("");
  const [result, setResult] = useState<typeof diseaseData[keyof typeof diseaseData] | null>(null);
  const [loading, setLoading] = useState(false);

  const onCheck = async () => {
    if (symptoms.trim().length < 3) {
      alert("Please describe your symptoms");
      return;
    }
    setLoading(true);
    setResult(null);

    // Simulate AI analysis delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Simple pattern matching for demo purposes
    const symptomsLower = symptoms.toLowerCase();
    let detectedDisease: keyof typeof diseaseData = "cold";

    if (symptomsLower.includes("fever") || symptomsLower.includes("temperature") || symptomsLower.includes("hot")) {
      detectedDisease = "fever";
    } else if (symptomsLower.includes("headache") || symptomsLower.includes("migraine") || symptomsLower.includes("pain in head")) {
      detectedDisease = "headache";
    } else if (symptomsLower.includes("stomach") || symptomsLower.includes("nausea") || symptomsLower.includes("vomiting") || symptomsLower.includes("digestive")) {
      detectedDisease = "stomach";
    }

    setResult(diseaseData[detectedDisease]);
    setLoading(false);
  };

  return (
    <div>
      {/* Header */}
      <div className="bg-gradient-warm text-primary-foreground px-6 pt-10 pb-8 rounded-b-[2rem]">
        <div className="flex items-center gap-2 mb-2">
          <BrainCircuit size={18} />
          <span className="text-xs font-bold uppercase tracking-wide">AI-Powered Health Analysis</span>
        </div>
        <h1 className="font-display font-extrabold text-2xl">Symptom Checker</h1>
        <p className="text-sm opacity-90 mt-1">Advanced AI analysis with visual insights</p>
      </div>

      <div className="px-6 py-5 space-y-5">
        {/* Input Section */}
        <div className="bg-card p-5 rounded-2xl shadow-card animate-fadeIn">
          <label className="text-sm font-semibold mb-2 block">Describe your symptoms</label>
          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            maxLength={2000}
            rows={4}
            placeholder="E.g. I have a headache, mild fever, and body aches for the past 2 days..."
            className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:outline-none resize-none text-sm"
          />

          <div className="flex gap-3 mt-3">
            <input
              type="number"
              min={0}
              max={120}
              value={age}
              onChange={(e) => setAge(e.target.value)}
              placeholder="Age (optional)"
              className="w-32 px-4 py-3 rounded-xl bg-background border border-border focus:border-primary focus:outline-none text-sm"
            />
            <button
              onClick={onCheck}
              disabled={loading}
              className="flex-1 bg-primary text-primary-foreground font-semibold py-3 rounded-xl shadow-glow disabled:opacity-60 flex items-center justify-center gap-2"
            >
              <Sparkles size={18} />
              {loading ? "Analyzing..." : "Analyze Symptoms"}
            </button>
          </div>
        </div>

        {/* Results Section */}
        {result && (
          <div className="space-y-4 animate-fadeIn">
            {/* Urgency Card */}
            <div className={`${result.urgency === "emergency" ? "bg-destructive text-primary-foreground" : result.urgency === "high" ? "bg-destructive/15" : result.urgency === "moderate" ? "bg-warning/20" : "bg-success/15"} p-4 rounded-2xl flex items-start gap-3`}>
              <Activity size={22} className={result.urgency === "emergency" ? "text-primary-foreground" : result.urgency === "high" ? "text-destructive" : result.urgency === "moderate" ? "text-warning-foreground" : "text-success-foreground"} />
              <div>
                <div className={`font-bold ${result.urgency === "emergency" ? "text-primary-foreground" : result.urgency === "high" ? "text-destructive" : result.urgency === "moderate" ? "text-warning-foreground" : "text-success-foreground"}`}>
                  {result.urgency === "emergency" ? "🚨 Emergency - Seek care now" : result.urgency === "high" ? "High urgency" : result.urgency === "moderate" ? "Moderate urgency" : "Low urgency"}
                </div>
                <p className={`text-sm mt-1 ${result.urgency === "emergency" ? "text-primary-foreground/90" : "text-foreground/80"}`}>{result.summary}</p>
              </div>
            </div>

            {/* Possible Conditions */}
            {result.possible_conditions.length > 0 && (
              <div className="bg-card p-4 rounded-2xl shadow-card">
                <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
                  <Stethoscope size={16} className="text-primary" />
                  Possible Conditions
                </h3>
                <div className="space-y-2">
                  {result.possible_conditions.map((c, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-muted/50 rounded-xl">
                      <span className={`mt-1 w-2 h-2 rounded-full flex-none ${c.likelihood === "high" ? "bg-destructive" : c.likelihood === "medium" ? "bg-warning" : "bg-success"}`} />
                      <div className="flex-1">
                        <div className="font-semibold text-sm">{c.name} <span className="text-xs text-muted-foreground font-normal">· {c.likelihood} likelihood</span></div>
                        <p className="text-xs text-muted-foreground mt-1">{c.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Symptom Distribution Chart */}
            <div className="bg-card p-4 rounded-2xl shadow-card">
              <div className="flex items-center gap-2 mb-4">
                <PieChartIcon size={18} className="text-medical-500" />
                <h3 className="font-bold text-sm">Symptom Distribution</h3>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={result.symptoms}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                      labelLine={false}
                      labelStyle={{ fontSize: '11px', fontWeight: '500' }}
                    >
                      {result.symptoms.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Treatment Effectiveness Chart */}
            <div className="bg-card p-4 rounded-2xl shadow-card">
              <div className="flex items-center gap-2 mb-4">
                <ThermometerSun size={18} className="text-medical-500" />
                <h3 className="font-bold text-sm">Treatment Effectiveness</h3>
              </div>
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={result.treatments}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-45} textAnchor="end" height={70} />
                    <YAxis label={{ value: 'Effectiveness (%)', angle: -90, position: 'insideLeft', fontSize: 11 }} tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                    <Bar dataKey="effectiveness" radius={[6, 6, 0, 0]}>
                      {result.treatments.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* What to do */}
            <div className="bg-card p-4 rounded-2xl shadow-card">
              <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
                <CheckCircle2 size={16} className="text-success" />
                What to do
              </h3>
              <ul className="space-y-2">
                {result.advice.map((a, i) => (
                  <li key={i} className="text-sm text-foreground/90 flex items-start gap-2">
                    <span className="text-primary mt-1">•</span>
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Find a doctor */}
            {result.see_doctor && (
              <Link to="/app/doctors" className="block bg-gradient-mint text-accent-foreground p-4 rounded-2xl shadow-card text-center font-semibold flex items-center justify-center gap-2">
                <Stethoscope size={18} />
                Find a Doctor Near You
              </Link>
            )}

            {/* Disclaimer */}
            <div className="bg-medical-50 p-4 rounded-2xl border border-medical-100">
              <p className="text-xs text-medical-700 text-center flex items-start justify-center gap-2">
                <Activity size={12} className="mt-0.5 flex-shrink-0" />
                <span>
                  <strong>Medical Disclaimer:</strong> This AI-powered analysis is for educational purposes only and should not replace professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or qualified health provider.
                </span>
              </p>
            </div>
          </div>
        )}

        {/* Medical History Section */}
        <div className="bg-card p-4 rounded-2xl shadow-card">
          <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
            <FileText size={16} className="text-primary" />
            Recent Check History
          </h3>
          <p className="text-sm text-muted-foreground text-center py-4">
            No recent symptom checks. Your analysis history will appear here.
          </p>
        </div>
      </div>
    </div>
  );
}