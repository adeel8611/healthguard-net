import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const inputSchema = z.object({
  symptoms: z.string().trim().min(3).max(2000),
  age: z.number().int().min(0).max(120).optional(),
});

export type SymptomResult = {
  urgency: "low" | "moderate" | "high" | "emergency";
  summary: string;
  possible_conditions: { name: string; likelihood: "low" | "medium" | "high"; description: string }[];
  advice: string[];
  see_doctor: boolean;
  disclaimer: string;
};

export const analyzeSymptoms = createServerFn({ method: "POST" })
  .inputValidator((d: unknown) => inputSchema.parse(d))
  .handler(async ({ data }): Promise<SymptomResult> => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) {
      return {
        urgency: "low",
        summary: "AI service is not configured.",
        possible_conditions: [],
        advice: ["Please consult a healthcare professional."],
        see_doctor: true,
        disclaimer: "This tool is not a substitute for professional medical advice.",
      };
    }

    const sys = `You are a careful medical triage assistant. Given symptoms, return STRICT JSON matching:
{
 "urgency": "low" | "moderate" | "high" | "emergency",
 "summary": short 1-2 sentence empathetic summary,
 "possible_conditions": array of {name, likelihood: "low"|"medium"|"high", description (1 sentence)} (max 4),
 "advice": array of 3-5 short actionable suggestions,
 "see_doctor": boolean (true if professional consultation recommended),
 "disclaimer": "This is not medical advice. Consult a healthcare professional."
}
Always include the disclaimer. Prefer caution. If symptoms suggest emergency (chest pain, stroke signs, severe bleeding, breathing difficulty), set urgency="emergency".`;

    const userMsg = `Patient${data.age ? ` (age ${data.age})` : ""} reports: ${data.symptoms}`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: sys },
          { role: "user", content: userMsg },
        ],
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("AI gateway error:", res.status, text);
      if (res.status === 429) {
        return { urgency: "low", summary: "Rate limit reached, try again shortly.", possible_conditions: [], advice: ["Try again in a minute."], see_doctor: true, disclaimer: "Not medical advice." };
      }
      if (res.status === 402) {
        return { urgency: "low", summary: "AI credits exhausted.", possible_conditions: [], advice: ["Add credits to continue."], see_doctor: true, disclaimer: "Not medical advice." };
      }
      throw new Error("AI request failed");
    }

    const json = await res.json() as { choices?: { message?: { content?: string } }[] };
    const content = json.choices?.[0]?.message?.content ?? "{}";
    try {
      const parsed = JSON.parse(content) as SymptomResult;
      return parsed;
    } catch {
      return { urgency: "low", summary: "Unable to parse response.", possible_conditions: [], advice: ["Please try rephrasing your symptoms."], see_doctor: true, disclaimer: "Not medical advice." };
    }
  });
