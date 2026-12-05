import { createHash, randomBytes } from "node:crypto";

// ---------------------------------------------------------------------------
// Credit packs (user-approved SecDork terms — do not change)
// Starter 50/$5, Pro 200/$15, Power 600/$35.
// 1 credit = 1 AI app generation (/api/generate). Credits never expire.
// Browsing, templates, editing, preview, and the free simulated preview
// stay free.
// ---------------------------------------------------------------------------
export const PACKS = {
  starter: { id: "starter", name: "Starter", credits: 50, priceUsd: 5 },
  pro: { id: "pro", name: "Pro", credits: 200, priceUsd: 15 },
  power: { id: "power", name: "Power", credits: 600, priceUsd: 35 },
};

// The Vercel Marketplace Upstash integration injects KV-branded names
// (KV_REST_API_URL / KV_REST_API_TOKEN) — accept either pair. This project
// shares the team's free dorkshield-credits store; every key here is
// namespaced ms: so balances can never collide with the other apps.
export function storeConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

export function creditsEnabled() {
  return storeConfig() !== null;
}

// License keys: MS-XXXXXX-XXXXXX-XXXXXX, stored only as SHA-256 hashes.
const KEY_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O/1/I/L

function keySegment() {
  const bytes = randomBytes(6);
  let out = "";
  for (let i = 0; i < 6; i++) out += KEY_ALPHABET[bytes[i] % KEY_ALPHABET.length];
  return out;
}

export function generateLicenseKey() {
  return `MS-${keySegment()}-${keySegment()}-${keySegment()}`;
}

export function normalizeLicenseKey(key) {
  return String(key).trim().toUpperCase().replace(/\s+/g, "");
}

export function hashLicenseKey(key) {
  return createHash("sha256").update(normalizeLicenseKey(key)).digest("hex");
}

// Upstash Redis over REST (plain fetch, no SDK).
//   ms:bal:<sha256>     -> integer balance (atomic DECR/INCR)
//   ms:meta:<sha256>    -> JSON { pack, createdAt, sessionId }
//   ms:session:<id>     -> JSON { key, pack, createdAt } (success-page display)
async function redisCommand(...args) {
  const cfg = storeConfig();
  if (!cfg) throw new Error("Credit store is not configured");
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw new Error(`Credit store request failed (HTTP ${res.status})`);
  const data = await res.json();
  if (data.error) throw new Error(`Credit store error: ${data.error}`);
  return data.result;
}

const balKey = (hash) => `ms:bal:${hash}`;
const metaKey = (hash) => `ms:meta:${hash}`;
const sessionKey = (sessionId) => `ms:session:${sessionId}`;

async function readBalance(hash) {
  const raw = await redisCommand("GET", balKey(hash));
  if (raw === null || raw === undefined) return null;
  const n = parseInt(raw, 10);
  return Number.isNaN(n) ? null : n;
}

/** Balance for a full license key, or null when the key is unknown. */
export async function getBalanceForKey(licenseKey) {
  const hash = hashLicenseKey(licenseKey);
  const meta = await redisCommand("GET", metaKey(hash));
  if (!meta) return null;
  return readBalance(hash);
}

/**
 * Create the license for a completed checkout session. Idempotent: a
 * re-delivered webhook returns the existing key, never double-credits.
 */
export async function createLicenseForSession(sessionId, packId) {
  const existingRaw = await redisCommand("GET", sessionKey(sessionId));
  if (existingRaw) {
    const existing = JSON.parse(existingRaw);
    const balance = await readBalance(hashLicenseKey(existing.key));
    return {
      key: existing.key,
      balance: balance ?? PACKS[existing.pack].credits,
      pack: existing.pack,
      created: false,
    };
  }

  const pack = PACKS[packId];
  const key = generateLicenseKey();
  const hash = hashLicenseKey(key);
  const createdAt = new Date().toISOString();

  await redisCommand("SET", balKey(hash), String(pack.credits));
  await redisCommand(
    "SET",
    metaKey(hash),
    JSON.stringify({ pack: packId, createdAt, sessionId })
  );

  const record = JSON.stringify({ key, pack: packId, createdAt });
  const setResult = await redisCommand("SET", sessionKey(sessionId), record, "NX");
  if (setResult === null) {
    // A concurrent delivery won the race — return the stored record instead.
    const winnerRaw = await redisCommand("GET", sessionKey(sessionId));
    if (winnerRaw) {
      const winner = JSON.parse(winnerRaw);
      const balance = await readBalance(hashLicenseKey(winner.key));
      return {
        key: winner.key,
        balance: balance ?? PACKS[winner.pack].credits,
        pack: winner.pack,
        created: false,
      };
    }
  }

  return { key, balance: pack.credits, pack: packId, created: true };
}

/** Look up the license issued for a checkout session (success page only). */
export async function getLicenseForSession(sessionId) {
  const raw = await redisCommand("GET", sessionKey(sessionId));
  if (!raw) return null;
  const record = JSON.parse(raw);
  const balance = await getBalanceForKey(record.key);
  return { key: record.key, pack: record.pack, balance };
}

// Per-request gate for the paid AI route.
// - "charged": 1 credit spent up front; caller refunds on AI failure.
// - "denied":  missing / unknown key or zero balance -> 402.
// - "error":   store not configured or unreachable -> 503 (fail closed:
//              paid AI never runs ungated).
export async function gateAiRequest(licenseKey) {
  if (!creditsEnabled()) return { status: "error" };
  if (!licenseKey || typeof licenseKey !== "string") return { status: "denied" };

  const keyHash = hashLicenseKey(licenseKey);
  try {
    const meta = await redisCommand("GET", metaKey(keyHash));
    if (!meta) return { status: "denied" };
    const newBalance = await redisCommand("DECR", balKey(keyHash));
    if (newBalance < 0) {
      await redisCommand("INCR", balKey(keyHash));
      return { status: "denied" };
    }
    return { status: "charged", keyHash, balance: newBalance };
  } catch (err) {
    console.error("Credit gate error:", err instanceof Error ? err.message : "unknown");
    return { status: "error" };
  }
}

/** Give a spent credit back (AI call failed). Best effort. */
export async function refundCredit(keyHash) {
  try {
    await redisCommand("INCR", balKey(keyHash));
  } catch {
    // Never let a refund failure mask the original error.
  }
}
