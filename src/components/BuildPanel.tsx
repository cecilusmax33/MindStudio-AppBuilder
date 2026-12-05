import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useApp } from "../store";
import { ACCENTS, SECTION_META, type AccentId, type SectionId } from "../types";
import { cn } from "../utils/cn";
import IconButton from "./IconButton";
import { Icon } from "./Icons";
import LicenseBar from "./LicenseBar";

const SUGGESTIONS = [
  "Coffee shop with online ordering",
  "Portfolio for a product designer",
  "SaaS analytics dashboard with revenue charts",
  "Blog about AI tools with a newsletter",
];

const ALL_SECTIONS = Object.keys(SECTION_META) as SectionId[];
const ACCENT_IDS = Object.keys(ACCENTS) as AccentId[];
const FIELD =
  "w-full rounded-xl border border-white/12 bg-white/[0.04] px-3 py-2.5 text-sm text-white outline-none transition duration-200 placeholder:text-white/35 focus:border-[var(--accent)] focus:bg-white/[0.06]";

export default function BuildPanel() {
  const { active, generating, submitPrompt, updateActive, toggleSection, moveSection } = useApp();
  const [draft, setDraft] = useState("");
  const threadRef = useRef<HTMLOListElement>(null);

  const available = ALL_SECTIONS.filter((id) => !active.sections.includes(id));

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [active.messages.length]);

  const send = () => {
    if (!draft.trim()) return;
    submitPrompt(draft);
    setDraft("");
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  };

  return (
    <div className="flex flex-col gap-8 p-4 md:p-5">
      <LicenseBar />

      <section aria-labelledby="chat-heading" className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 id="chat-heading" className="text-sm font-bold">
            Conversation
          </h2>
          <span className="text-xs text-white/45">{active.messages.length} messages</span>
        </div>

        <ol ref={threadRef} aria-live="polite" className="scrollbar-thin flex max-h-72 flex-col gap-2.5 overflow-y-auto pr-1">
          {active.messages.map((message) => (
            <li
              key={message.id}
              className={cn(
                "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                message.role === "user"
                  ? "ml-auto rounded-br-md bg-white text-black"
                  : "rounded-bl-md border border-white/10 bg-white/[0.06] text-white/85",
              )}
            >
              {message.text}
            </li>
          ))}
        </ol>

        <form
          onSubmit={onSubmit}
          className="rounded-2xl border border-white/12 bg-white/[0.04] p-2 transition duration-300 focus-within:border-[var(--accent)] focus-within:shadow-[0_0_0_3px_rgba(255,255,255,.06)]"
        >
          <label htmlFor="prompt" className="sr-only">
            Describe an app or a change
          </label>
          <textarea
            id="prompt"
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder={'Describe an app, or try "add pricing" or "make it violet"'}
            className="w-full resize-none bg-transparent px-2 py-1.5 text-sm text-white outline-none placeholder:text-white/40"
          />
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-white/40">
              {generating ? "Generating with AI…" : "Enter to send · Shift+Enter for a new line"}
            </span>
            <button
              type="submit"
              aria-label="Send"
              disabled={!draft.trim() || generating}
              className="grid size-9 place-items-center rounded-xl bg-[var(--accent)] text-black transition duration-200 hover:scale-105 hover:brightness-110 active:scale-95 disabled:pointer-events-none disabled:opacity-40"
            >
              <Icon name="send" size={16} />
            </button>
          </div>
        </form>

        <div className="flex flex-wrap gap-2">
          {SUGGESTIONS.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => submitPrompt(suggestion)}
              className="rounded-full border border-white/12 bg-white/[0.03] px-3 py-1.5 text-left text-xs text-white/70 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--accent)] hover:text-white"
            >
              {suggestion}
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="sections-heading" className="flex flex-col gap-3">
        <h2 id="sections-heading" className="text-sm font-bold">
          Sections
        </h2>

        <ul className="flex flex-col gap-2">
          {active.sections.map((id, index) => {
            const meta = SECTION_META[id];
            const locked = id === "hero";
            const last = index === active.sections.length - 1;
            return (
              <li
                key={id}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5 transition duration-200 hover:border-white/20"
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-md bg-white/10 text-[11px] font-bold tabular-nums text-white/70">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{meta.label}</p>
                  <p className="truncate text-xs text-white/45">{meta.hint}</p>
                </div>
                <div className="flex items-center">
                  <IconButton label={`Move ${meta.label} up`} icon="arrow-up" disabled={locked || index <= 1} onClick={() => moveSection(id, -1)} />
                  <IconButton label={`Move ${meta.label} down`} icon="arrow-down" disabled={locked || last} onClick={() => moveSection(id, 1)} />
                  <IconButton label={`Remove ${meta.label}`} icon="x" tone="danger" disabled={locked} onClick={() => toggleSection(id)} />
                </div>
              </li>
            );
          })}
        </ul>

        {available.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {available.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => toggleSection(id)}
                className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-white/20 px-3 py-1.5 text-xs font-semibold text-white/70 transition duration-200 hover:border-[var(--accent)] hover:text-white active:scale-95"
              >
                <Icon name="plus" size={13} />
                {SECTION_META[id].label}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-xs text-white/45">Every section is on the page.</p>
        )}
      </section>

      <section aria-labelledby="style-heading" className="flex flex-col gap-4">
        <h2 id="style-heading" className="text-sm font-bold">
          Content &amp; style
        </h2>

        <label className="flex flex-col gap-1.5 text-xs font-semibold text-white/60">
          App name
          <input
            value={active.name}
            maxLength={40}
            onChange={(e) => updateActive({ name: e.target.value })}
            className={FIELD}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-semibold text-white/60">
          Headline
          <textarea
            rows={2}
            value={active.headline}
            maxLength={120}
            onChange={(e) => updateActive({ headline: e.target.value })}
            className={cn(FIELD, "resize-none")}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-xs font-semibold text-white/60">
          Subheadline
          <textarea
            rows={3}
            value={active.subheadline}
            maxLength={220}
            onChange={(e) => updateActive({ subheadline: e.target.value })}
            className={cn(FIELD, "resize-none")}
          />
        </label>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs font-semibold text-white/60">Accent color</legend>
          <div className="flex flex-wrap gap-2.5">
            {ACCENT_IDS.map((id) => {
              const selected = active.accent === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={ACCENTS[id].label}
                  aria-pressed={selected}
                  onClick={() => updateActive({ accent: id })}
                  style={{ background: ACCENTS[id].hex }}
                  className={cn(
                    "size-8 rounded-full ring-2 ring-offset-2 ring-offset-[#07090c] transition duration-200 hover:scale-110 active:scale-95",
                    selected ? "ring-white" : "ring-transparent",
                  )}
                />
              );
            })}
          </div>
        </fieldset>
      </section>
    </div>
  );
}
