import { NextResponse } from "next/server";

// Models to try in order. If one is busy or unavailable, the next is used.
const MODELS = [
  process.env.GEMINI_MODEL,
  "gemini-3.5-flash-lite",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
].filter(Boolean) as string[];

const CATEGORIES = ["Electricity", "Plumbing", "Internet", "Cleaning", "Furniture", "Other"];
const PRIORITIES = ["Low", "Medium", "High"];

async function callGemini(model: string, prompt: string, apiKey: string) {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
      }),
    }
  );
  const data = await response.json();
  return { ok: response.ok, status: response.status, data };
}

export async function POST(request: Request) {
  try {
    const { description, location } = await request.json();

    if (typeof description !== "string" || description.trim().length < 10) {
      return NextResponse.json(
        { error: "Please enter at least 10 characters describing the issue." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini is not configured. Add GEMINI_API_KEY to .env.local and restart the server." },
        { status: 503 }
      );
    }

    const prompt = `You are a campus facilities support assistant. Analyze this maintenance report.
Location: ${String(location || "Not specified").slice(0, 120)}
Report: ${description.trim().slice(0, 1500)}
Return ONLY valid JSON with exactly these keys:
{"title":"short clear title, max 8 words","category":"Electricity|Plumbing|Internet|Cleaning|Furniture|Other","priority":"Low|Medium|High","suggestion":"one practical next step, max 35 words"}
Use High only for urgent safety risks, major outages, or issues affecting many people. Do not invent facts.`;

    let lastError = "Gemini request failed. Check your API key and model access.";
    let raw: string | undefined;

    for (const model of MODELS) {
      const { ok, status, data } = await callGemini(model, prompt, apiKey);

      if (ok) {
        raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        break;
      }

      lastError = data?.error?.message || lastError;
      // Try the next model only for busy or unavailable responses
      if (![404, 429, 500, 503].includes(status)) break;
    }

    if (!raw) {
      return NextResponse.json({ error: lastError }, { status: 502 });
    }

    // Strip code fences in case the model wraps the JSON
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return NextResponse.json({
      title: String(parsed.title || "Campus maintenance issue").slice(0, 80),
      category: CATEGORIES.includes(parsed.category) ? parsed.category : "Other",
      priority: PRIORITIES.includes(parsed.priority) ? parsed.priority : "Medium",
      suggestion: String(parsed.suggestion || "Please contact the campus maintenance team.").slice(0, 240),
    });
  } catch {
    return NextResponse.json(
      { error: "Could not process this report. Check your connection and try again." },
      { status: 500 }
    );
  }
}