import { creditsEnabled, getBalanceForKey } from "../../lib/credits.js";
import { readJsonBody, sendJson } from "../../lib/http.js";

// POST /api/credits/balance  { key } -> { success: true, balance }

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { success: false, error: "method_not_allowed" });
  }
  if (!creditsEnabled()) {
    return sendJson(res, 503, { success: false, error: "credits_not_configured" });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { success: false, error: "invalid_json" });
  }

  const key = body.key;
  if (!key || typeof key !== "string") {
    return sendJson(res, 400, { success: false, error: "key_required" });
  }

  try {
    const balance = await getBalanceForKey(key);
    if (balance === null) {
      return sendJson(res, 404, { success: false, error: "unknown_key" });
    }
    return sendJson(res, 200, { success: true, balance });
  } catch (err) {
    console.error(
      "Balance lookup error:",
      err instanceof Error ? err.message : "unknown"
    );
    return sendJson(res, 500, { success: false, error: "balance_lookup_failed" });
  }
}
