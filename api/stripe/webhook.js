import { createHmac, timingSafeEqual } from "node:crypto";
import {
  PACKS,
  createLicenseForSession,
  creditsEnabled,
} from "../../lib/credits.js";
import { readRawBody, sendJson } from "../../lib/http.js";

// POST /api/stripe/webhook
// Manual Stripe signature verification against the RAW body (HMAC-SHA256,
// signed payload "<timestamp>.<raw body>", 5-minute tolerance). Handles only
// checkout.session.completed; the pack comes from session.metadata.pack.
// License creation is idempotent per checkout session.

export const config = { api: { bodyParser: false } };

const SIGNATURE_TOLERANCE_SECONDS = 300;

function verifyStripeSignature(rawBody, sigHeader, secret) {
  let timestamp = "";
  const signatures = [];
  for (const part of sigHeader.split(",")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const k = part.slice(0, eq);
    const v = part.slice(eq + 1);
    if (k === "t") timestamp = v;
    if (k === "v1") signatures.push(v);
  }
  if (!timestamp || signatures.length === 0) return false;

  const ts = parseInt(timestamp, 10);
  if (Number.isNaN(ts)) return false;
  if (Math.abs(Date.now() / 1000 - ts) > SIGNATURE_TOLERANCE_SECONDS) return false;

  const expected = createHmac("sha256", secret)
    .update(`${timestamp}.${rawBody}`, "utf8")
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");

  return signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, "utf8");
    return (
      sigBuf.length === expectedBuf.length && timingSafeEqual(sigBuf, expectedBuf)
    );
  });
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return sendJson(res, 405, { error: "method_not_allowed" });
  }

  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) {
    return sendJson(res, 503, { error: "webhook_not_configured" });
  }

  const rawBody = await readRawBody(req);
  const sigHeader = req.headers["stripe-signature"];
  if (!sigHeader || !verifyStripeSignature(rawBody, sigHeader, secret)) {
    return sendJson(res, 400, { error: "invalid_signature" });
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return sendJson(res, 400, { error: "invalid_payload" });
  }

  if (event.type !== "checkout.session.completed") {
    return sendJson(res, 200, { received: true, ignored: event.type });
  }

  const session = event.data?.object ?? {};
  const packId = session.metadata?.pack;
  if (!packId || !(packId in PACKS)) {
    console.error(
      "Stripe webhook: checkout.session.completed without valid metadata.pack"
    );
    return sendJson(res, 200, { received: true, error: "pack_missing" });
  }

  if (!creditsEnabled()) {
    return sendJson(res, 500, { error: "credits_store_not_configured" });
  }

  try {
    await createLicenseForSession(session.id, packId);
  } catch (err) {
    console.error(
      "Stripe webhook: license creation failed:",
      err instanceof Error ? err.message : "unknown"
    );
    return sendJson(res, 500, { error: "license_creation_failed" });
  }

  return sendJson(res, 200, { received: true });
}
