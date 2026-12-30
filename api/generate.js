import { gateAiRequest, refundCredit } from "../lib/credits.js";
import { readJsonBody, sendJson } from "../lib/http.js";

// POST /api/generate  { prompt, licenseKey? }  (key may also arrive as the
// x-license-key header). 1 credit = 1 AI generation. The credit is spent up
// front and refunded if generation is unconfigured or errors, so a failed
// generation never consumes a paid credit.
//
// API swap (2026-12-29, Cecil's rule: a project blocked on a Google API key
// gets switched to the best-matching API instead of waiting on a key).
// Provider chain, first success wins; no secret is ever in code:
//   1. AI_API_KEY (optional, env only) — any OpenAI-compatible endpoint.
//      AI_BASE_URL overrides the base (default: Vercel AI Gateway),
//      AI_MODEL overrides the model. Setting this ONE env var in Vercel
//      Production is the manual activation path.
//   2. Vercel AI Gateway via the deployment's own OIDC token
//      (VERCEL_OIDC_TOKEN env / x-vercel-oidc-token header, or
//      AI_GATEWAY_API_KEY if set). No key for Cecil to supply: the Hobby
//      team's free monthly AI Gateway credit / zero-priced gateway routes
//      cover it (see GATEWAY_MODELS: free tier refuses newer models).
//      Gateway
//      credit is prepaid/free-tier, so an exhausted balance fails the
//      request (credit refunded) instead of charging the team.
//   3. Keyless free fallbacks (best effort, rate-limited, zero spend):
//      Pollinations Classic and LLM7 anonymous tiers. Disable with
//      AI_DISABLE_FREE_FALLBACK=1.
// If no provider is configured at all, the route returns a clean
// ai_not_configured / waiting_for_key state and refunds the credit.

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

const GATEWAY_BASE_URL = "https://ai-gateway.vercel.sh/v1";
// Free-tier reality (verified live 2026-12-29): newer flagship/lite models
// return 403 "Free tier users do not have access to this model" on free
// credit. Zero-priced gateway routes and older snapshots are allowed, so
// the gateway provider tries these in order. AI_MODEL overrides the list.
const GATEWAY_MODELS = [
  "alibaba/qwen3.7-flash",
  "nvidia/nemotron-3.5-lightning-free",
  "recursive/flint-v1.1",
  "deepseek/deepseek-v3.1",
];
const DEFAULT_MODEL = GATEWAY_MODELS[0];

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

function buildInstruction(prompt) {
  return [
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
}

// Ordered provider list for this request. `apiKey: null` means the provider
// is keyless and must be called with NO Authorization header (Pollinations
// Classic treats any bearer token as a paid key and rejects it).
function providersFor(req) {
  const providers = [];
  const model = process.env.AI_MODEL || DEFAULT_MODEL;

  if (process.env.AI_API_KEY) {
    providers.push({
      name: "custom",
      url: `${(process.env.AI_BASE_URL || GATEWAY_BASE_URL).replace(/\/$/, "")}/chat/completions`,
      apiKey: process.env.AI_API_KEY,
      model,
      timeoutMs: 15000,
    });
  }

  const gatewayKey =
    process.env.AI_GATEWAY_API_KEY ||
    process.env.VERCEL_OIDC_TOKEN ||
    req.headers["x-vercel-oidc-token"];
  if (gatewayKey && !process.env.AI_API_KEY) {
    const models = process.env.AI_MODEL ? [process.env.AI_MODEL] : GATEWAY_MODELS;
    for (const gatewayModel of models) {
      providers.push({
        name: "vercel-ai-gateway",
        url: `${GATEWAY_BASE_URL}/chat/completions`,
        apiKey: gatewayKey,
        model: gatewayModel,
        timeoutMs: 15000,
      });
    }
  }

  if (process.env.AI_DISABLE_FREE_FALLBACK !== "1") {
    providers.push({
      name: "pollinations-free",
      url: "https://text.pollinations.ai/openai",
      apiKey: null,
      model: "openai-fast",
      timeoutMs: 15000,
    });
    providers.push({
      name: "llm7-free",
      url: "https://api.llm7.io/v1/chat/completions",
      // LLM7's documented anonymous key; not a secret.
      apiKey: "unused",
      model: "gpt-oss:20b",
      timeoutMs: 10000,
    });
  }

  return providers;
}

async function callProvider(provider, instruction) {
  const headers = { "Content-Type": "application/json" };
  if (provider.apiKey) headers.Authorization = `Bearer ${provider.apiKey}`;

  const payload = {
    model: provider.model,
    messages: [{ role: "user", content: instruction }],
    temperature: 0.7,
    max_tokens: 800,
    response_format: { type: "json_object" },
  };
  let res = await fetch(provider.url, {
    method: "POST",
    headers,
    signal: AbortSignal.timeout(provider.timeoutMs),
    body: JSON.stringify(payload),
  });
  if (res.status === 400) {
    // Some OpenAI-compatible providers reject response_format; retry plain.
    delete payload.response_format;
    res = await fetch(provider.url, {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(provider.timeoutMs),
      body: JSON.stringify(payload),
    });
  }

  if (!res.ok) {
    const detail = (await res.text().catch(() => "")).slice(0, 300);
    throw new Error(
      `${provider.name} request failed (HTTP ${res.status})${detail ? `: ${detail}` : ""}`
    );
  }
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content;
  if (!text || typeof text !== "string") {
    throw new Error(`${provider.name} returned no content`);
  }

  let parsed;
  try {
    parsed = JSON.parse(text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, ""));
  } catch {
    throw new Error(`${provider.name} returned unparseable content`);
  }
  const spec = sanitizeSpec(parsed);
  if (!spec) throw new Error(`${provider.name} returned an invalid spec`);
  return spec;
}

async function generateSpec(req, prompt) {
  const providers = providersFor(req);
  if (providers.length === 0) {
    const err = new Error("AI generation is not configured yet");
    err.code = "ai_not_configured";
    throw err;
  }

  const instruction = buildInstruction(prompt);
  const failures = [];
  // Hard overall budget: the function is killed at 60s, and the credit
  // refund in the handler must always get to run.
  const deadline = Date.now() + 45000;
  for (const provider of providers) {
    const remaining = deadline - Date.now();
    if (remaining < 3000) {
      failures.push(`${provider.name} skipped (time budget)`);
      continue;
    }
    try {
      const spec = await callProvider(
        { ...provider, timeoutMs: Math.min(provider.timeoutMs, remaining) },
        instruction
      );
      return { spec, provider: provider.name, model: provider.model };
    } catch (err) {
      const msg = err instanceof Error ? err.message : "unknown";
      console.error("AI provider failed:", msg);
      failures.push(msg);
    }
  }
  throw new Error(`All AI providers failed: ${failures.join("; ")}`);
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    // Health/config probe: provider NAMES only, never keys or tokens.
    // Lets launch checks confirm the swap layer is configured (e.g. the
    // deployment OIDC token is present) without spending a credit.
    const providers = providersFor(req).map((p) => p.name);
    return sendJson(res, 200, {
      success: true,
      status: providers.length > 0 ? "ready" : "waiting_for_key",
      providers,
      model: process.env.AI_MODEL || DEFAULT_MODEL,
    });
  }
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
    const { spec, provider, model } = await generateSpec(req, prompt);
    return sendJson(res, 200, {
      success: true,
      spec,
      provider,
      model,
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
      status: notConfigured ? "waiting_for_key" : "provider_unavailable",
      message: notConfigured
        ? "AI generation is not switched on yet. Your credit was refunded."
        : "AI generation failed. Your credit was refunded.",
      creditsRemaining: gate.balance + 1,
    });
  }
}
