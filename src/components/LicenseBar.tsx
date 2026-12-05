import { useCallback, useEffect, useState } from "react";

export const LICENSE_KEY_STORAGE = "mindstudio-license-key";

/**
 * License-key bar for AI credit packs. The key lives in localStorage; the
 * balance is checked against /api/credits/balance. Without a key, prompt
 * generation stays the free simulated preview.
 */
export default function LicenseBar() {
  const [key, setKey] = useState(() => {
    try {
      return localStorage.getItem(LICENSE_KEY_STORAGE) ?? "";
    } catch {
      return "";
    }
  });
  const [balance, setBalance] = useState<number | null>(null);
  const [status, setStatus] = useState<string>("");

  const checkBalance = useCallback(async (candidate: string) => {
    const clean = candidate.trim();
    if (!clean) {
      setBalance(null);
      setStatus("");
      return;
    }
    try {
      const res = await fetch("/api/credits/balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key: clean }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setBalance(data.balance);
        setStatus("");
      } else if (res.status === 404) {
        setBalance(null);
        setStatus("Key not recognized — check it and try again.");
      } else {
        setBalance(null);
        setStatus("Couldn't check the balance right now.");
      }
    } catch {
      setBalance(null);
      setStatus("Couldn't check the balance right now.");
    }
  }, []);

  useEffect(() => {
    if (key) void checkBalance(key);
    // Only on mount — later checks happen on save / generation events.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onCredits = (event: Event) => {
      const detail = (event as CustomEvent<{ balance?: number }>).detail;
      if (typeof detail?.balance === "number") setBalance(detail.balance);
    };
    window.addEventListener("mindstudio:credits", onCredits);
    return () => window.removeEventListener("mindstudio:credits", onCredits);
  }, []);

  const save = () => {
    const clean = key.trim();
    try {
      if (clean) localStorage.setItem(LICENSE_KEY_STORAGE, clean);
      else localStorage.removeItem(LICENSE_KEY_STORAGE);
    } catch {
      // Storage unavailable — the key still applies for this session's input.
    }
    void checkBalance(clean);
  };

  return (
    <section
      aria-labelledby="credits-heading"
      className="rounded-2xl border border-white/12 bg-white/[0.04] p-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="credits-heading" className="text-sm font-bold">
          AI credits
        </h2>
        {balance !== null ? (
          <span className="rounded-full bg-[var(--accent)] px-2.5 py-0.5 text-xs font-bold text-black">
            {balance} credits
          </span>
        ) : (
          <a
            href="/buy"
            className="text-xs font-semibold text-[var(--accent)] underline-offset-2 hover:underline"
          >
            Buy credits
          </a>
        )}
      </div>
      <p className="mt-1 text-xs leading-relaxed text-white/50">
        1 credit = 1 real AI generation. No key? Prompts still make a free
        simulated preview.
      </p>
      <div className="mt-2.5 flex gap-2">
        <label htmlFor="license-key" className="sr-only">
          License key
        </label>
        <input
          id="license-key"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") save();
          }}
          placeholder="MS-XXXXXX-XXXXXX-XXXXXX"
          autoComplete="off"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2 font-mono text-xs text-white outline-none transition duration-200 placeholder:text-white/30 focus:border-[var(--accent)]"
        />
        <button
          type="button"
          onClick={save}
          className="shrink-0 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-white transition duration-200 hover:bg-white/20 active:scale-95"
        >
          Save
        </button>
      </div>
      {status ? <p className="mt-2 text-xs text-amber-300">{status}</p> : null}
      {balance !== null ? (
        <a
          href="/buy"
          className="mt-2 inline-block text-xs font-semibold text-white/55 underline-offset-2 hover:text-white hover:underline"
        >
          Top up credits
        </a>
      ) : null}
    </section>
  );
}
