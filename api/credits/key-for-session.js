import { creditsEnabled, getLicenseForSession } from "../../lib/credits.js";
import { sendJson } from "../../lib/http.js";

// GET /api/credits/key-for-session?session_id=cs_...
// The one place a full license key is sent back — the buyer saves it on the
// /buy/success page.

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return sendJson(res, 405, { success: false, error: "method_not_allowed" });
  }

  const url = new URL(req.url, "https://mindstudio-appbuilder.vercel.app");
  const sessionId = url.searchParams.get("session_id");
  if (!sessionId) {
    return sendJson(res, 400, { success: false, error: "session_id_required" });
  }
  if (!creditsEnabled()) {
    return sendJson(res, 404, { success: false, error: "not_found" });
  }

  try {
    const record = await getLicenseForSession(sessionId);
    if (!record) {
      return sendJson(res, 404, { success: false, error: "not_found" });
    }
    return sendJson(res, 200, {
      success: true,
      key: record.key,
      pack: record.pack,
      balance: record.balance,
    });
  } catch (err) {
    console.error(
      "Session key lookup error:",
      err instanceof Error ? err.message : "unknown"
    );
    return sendJson(res, 500, { success: false, error: "lookup_failed" });
  }
}
