import { gateAiRequest, refundCredit } from "../lib/credits.js";
import { readJsonBody, sendJson } from "../lib/http.js";

// POST /api/generate  { prompt, licenseKey? }  (key may also arrive as the
// x-license-key header). 1 credit = 1 AI generation. The credit is spent up
// front and refunded if Gemini is unconfigured or errors, so a failed
// generation never consumes a paid credit.

export const config = { api: { bodyParser: false } };

const CATEGORIES = ["landing", "store", "dashboard", "portfolio", "blog"];
const ACCENTS = ["amber", "cyan", "violet", "emerald", "rose"];
const SECTIONS = [
  "hero",
  "stats",
  "features",
  "gallery",
  "pricing",
  "testimonials",
  "contact",
];

function cleanText(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function sanitizeSpec(raw) {
  if (!raw || typeof raw !== "object") return null;
  const name = cleanText(raw.name, 40);
  const headline = cleanText(raw.headline, 120);
  const subheadline = cleanText(raw.subheadline, 220);
  if (!name || !headline) return null;

  const category = CATEGORIES.includes(raw.category) ? raw.category : "landing";
  const accent = ACCENTS.includes(raw.accent) ? raw.accent : "violet";

  let sections = Array.isArray(raw.sections)
    ? raw.sections.filter((s) => SECTIONS.includes(s))
    : [];
  sections = [...new Set(sections)];
  if (!sections.includes("hero")) sections.unshift("hero");
  if (sections.length < 3) {
    for (const fallback of ["features", "testimonials", "contact"]) {
      if (!sections.includes(fallback)) sections.push(fallback);
      if (sections.length >= 3) break;
    }
  }

  return {
    name,
    headline,
    subheadline:
      subheadline ||
      "Built from your prompt with MindStudio AI. Edit the copy, reorder sections, and check every device in the live preview.",
    category,
    accent,
    sections: sections.slice(0, 7),
    summary: cleanText(raw.summary, 400),
  };
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error("AI generation is not configured yet");
    err.code = "ai_not_configured";
    throw err;
  }

  const instruction = [
    "You are MindStudio, an AI app builder. Turn the user's app idea into a",
    "polished app spec. Reply with ONLY a JSON object, no markdown fences,",
    "with exactly these fields:",
    `- "name": short brandable app name (max 40 chars)`,
    `- "headline": punchy hero headline (max 120 chars)`,
    `- "subheadline": one or two sentences of hero copy (max 220 chars)`,
    `- "category": one of ${CATEGORIES.join(", ")}`,
    `- "accent": one of ${ACCENTS.join(", ")}`,
    `- "sections": ordered array of 3-6 from ${SECTIONS.join(", ")}, starting with "hero"`,
    `- "summary": one friendly sentence describing what you built (max 400 chars)`,
    "",
    `App idea: ${prompt}`,
  ].join("\n");

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: instruction }] }],
        generationConfig: {
          temperature: 0.7,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  if (!res.ok) {
    throw new Error(`Gemini request failed (HTTP ${res.status})`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((part) => part.text || "")
    .join("");
  if (!text) throw new Error("Gemini returned no content");

  let parsed;
  try {
    parsed = JSON.parse(text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
  } catch {
    throw new Error("Gemini returned unparseable content");
  }
  const spec = sanitizeSpec(parsed);
  if (!spec) throw new Error("Gemini returned an invalid spec");
  return spec;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { success: false, error: "method_not_allowed" });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { success: false, error: "invalid_json" });
  }

  const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt) {
    return sendJson(res, 400, { success: false, error: "prompt_required" });
  }
  if (prompt.length > 2000) {
    return sendJson(res, 400, { success: false, error: "prompt_too_long" });
  }

  const licenseKey = req.headers["x-license-key"] || body.licenseKey;
  const gate = await gateAiRequest(licenseKey);
  if (gate.status === "denied") {
    return sendJson(res, 402, {
      success: false,
      error: "credits_required",
      buyUrl: "/buy",
    });
  }
  if (gate.status === "error") {
    return sendJson(res, 503, { success: false, error: "credits_unavailable" });
  }

  try {
    const spec = await callGemini(prompt);
    return sendJson(res, 200, {
      success: true,
      spec,
      creditsRemaining: gate.balance,
    });
  } catch (err) {
    await refundCredit(gate.keyHash);
    const notConfigured = err && err.code === "ai_not_configured";
    console.error(
      "AI generation error:",
      err instanceof Error ? err.message : "unknown"
    );
    return sendJson(res, notConfigured ? 503 : 502, {
      success: false,
      error: notConfigured ? "ai_not_configured" : "generation_failed",
      message: notConfigured
        ? "AI generation is not switched on yet. Your credit was refunded."
        : "AI generation failed. Your credit was refunded.",
      creditsRemaining: gate.balance + 1,
    });
  }
}
