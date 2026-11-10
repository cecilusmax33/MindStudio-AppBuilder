import { useMemo, useState, type ChangeEvent, type ComponentType, type FormEvent, type ReactNode } from "react";
import { FEATURES, GALLERY_TITLES, ITEMS, PLANS, RANGES, STATS, TESTIMONIALS, series, type RangeId } from "../lib/content";
import { CATEGORY_META, type AppSpec, type SectionId } from "../types";
import { cn } from "../utils/cn";
import { Icon } from "./Icons";

export interface SectionProps {
  spec: AppSpec;
  onNavigate: (id: SectionId) => void;
  onAddToCart: (title: string) => void;
  cartItems: string[];
}

const SECTION_CLASS = "scroll-mt-16 border-t border-white/[0.08] px-5 py-14 @md:px-10 @md:py-20";
const FIELD_BASE =
  "w-full rounded-xl border bg-white/[0.04] px-3.5 py-2.5 text-sm text-white outline-none transition duration-200 placeholder:text-white/35 focus:border-[var(--accent)] focus:bg-white/[0.06]";

function SectionHeading({ eyebrow, title, body }: { eyebrow: string; title: string; body?: string }) {
  return (
    <div className="max-w-xl">
      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--accent)]">{eyebrow}</p>
      <h2 className="mt-3 text-balance text-2xl font-black leading-tight tracking-tight @md:text-3xl">{title}</h2>
      {body && <p className="mt-3 text-pretty text-sm leading-relaxed text-white/60 @md:text-base">{body}</p>}
    </div>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-xs font-semibold text-white/65">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}

/* ---------- Hero ---------- */

export function Hero({ spec, onNavigate }: SectionProps) {
  const meta = CATEGORY_META[spec.category];
  const target = [meta.ctaTarget, ...spec.sections].find((id) => spec.sections.includes(id));

  return (
    <section id="hero" className="relative isolate overflow-hidden px-5 pb-16 pt-14 @md:px-10 @md:pb-24 @md:pt-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 55% at 50% 0%, color-mix(in oklab, var(--accent) 30%, transparent), transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.06]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,.7) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.7) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(ellipse at top, #000 20%, transparent 70%)",
        }}
      />

      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1 text-xs font-semibold text-white/80">
          <span className="size-1.5 rounded-full bg-[var(--accent)]" />
          {meta.label}
        </span>
        <h1 className="mt-6 text-balance text-3xl font-black leading-[1.05] tracking-tight @md:text-5xl @xl:text-6xl">{spec.headline}</h1>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-base leading-relaxed text-white/65 @md:text-lg">{spec.subheadline}</p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            disabled={!target}
            onClick={() => target && onNavigate(target)}
            style={{ boxShadow: "0 10px 30px -12px var(--accent)" }}
            className="group inline-flex h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-5 text-sm font-bold text-black transition duration-300 hover:-translate-y-0.5 hover:brightness-110 active:translate-y-0 active:scale-[.98]"
          >
            {meta.cta}
            <Icon name="arrow-right" size={16} className="transition duration-300 group-hover:translate-x-0.5" />
          </button>
          {spec.sections.includes("features") && (
            <button
              type="button"
              onClick={() => onNavigate("features")}
              className="inline-flex h-11 items-center rounded-full border border-white/15 px-5 text-sm font-semibold text-white/85 transition duration-300 hover:border-white/40 hover:bg-white/10 active:scale-[.98]"
            >
              How it works
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

/* ---------- Stats & dashboard chart ---------- */

export function Stats({ spec }: SectionProps) {
  const isDashboard = spec.category === "dashboard";
  const [rangeId, setRangeId] = useState<RangeId>("30d");
  const range = RANGES.find((r) => r.id === rangeId) ?? RANGES[0];
  const data = useMemo(() => series(range.points, range.seed), [range]);
  const peak = Math.max(...data);

  return (
    <section id="stats" className={SECTION_CLASS}>
      <div className="flex flex-wrap items-end justify-between gap-5">
        <SectionHeading eyebrow="Key numbers" title={isDashboard ? "Performance overview" : "By the numbers"} />
        {isDashboard && (
          <div role="group" aria-label="Time range" className="flex items-center rounded-full border border-white/12 bg-white/[0.04] p-1">
            {RANGES.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={rangeId === r.id}
                onClick={() => setRangeId(r.id)}
                className={cn(
                  "rounded-full px-3 py-1 text-xs font-bold transition duration-200",
                  rangeId === r.id ? "bg-[var(--accent)] text-black" : "text-white/60 hover:text-white",
                )}
              >
                {r.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <dl className="mt-10 grid grid-cols-2 gap-3 @md:grid-cols-4">
        {STATS[spec.category].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]"
          >
            <dt className="text-xs font-medium text-white/50">{stat.label}</dt>
            <dd className="mt-2 text-2xl font-black tabular-nums @md:text-3xl">{stat.value}</dd>
            <dd className="mt-1 text-xs font-semibold text-[var(--accent)]">{stat.delta}</dd>
          </div>
        ))}
      </dl>

      {isDashboard && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-bold">Revenue trend</p>
            <p className="text-xs text-white/50">
              Peak {peak}k · last {range.label.toLowerCase()}
            </p>
          </div>
          <div
            key={range.id}
            role="img"
            aria-label={`Revenue bar chart for the last ${range.label}, peak ${peak}k`}
            className="mt-6 flex h-48 items-end gap-1.5"
          >
            {data.map((value, i) => (
              <div key={i} className="group relative flex h-full flex-1 items-end">
                <div
                  className="bar-grow w-full rounded-t-md bg-[var(--accent)] opacity-60 transition duration-300 group-hover:opacity-100"
                  style={{ height: `${(value / peak) * 100}%`, animationDelay: `${i * 25}ms` }}
                />
                <span className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-black opacity-0 transition duration-200 group-hover:opacity-100">
                  {value}k
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/* ---------- Features ---------- */

export function Features({ spec }: SectionProps) {
  return (
    <section id="features" className={SECTION_CLASS}>
      <SectionHeading eyebrow="Why it works" title={`Everything ${spec.name} needs, out of the box`} />
      <ul className="mt-10 grid gap-4 @md:grid-cols-3">
        {FEATURES.map((feature) => (
          <li
            key={feature.title}
            className="group rounded-2xl border border-white/10 bg-white/[0.03] p-6 transition duration-300 hover:-translate-y-1 hover:border-[var(--accent)]"
          >
            <span className="grid size-11 place-items-center rounded-xl bg-[var(--accent)] text-black transition duration-300 group-hover:scale-110">
              <Icon name={feature.icon} size={20} />
            </span>
            <h3 className="mt-5 text-base font-bold">{feature.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/60">{feature.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Gallery with search, filters, cart & saves ---------- */

export function Gallery({ spec, onAddToCart, cartItems }: SectionProps) {
  const items = ITEMS[spec.category];
  const isStore = spec.category === "store";
  const heading = GALLERY_TITLES[spec.category];
  const tags = useMemo(() => ["All", ...Array.from(new Set(items.map((item) => item.tag)))], [items]);
  const [tag, setTag] = useState("All");
  const [query, setQuery] = useState("");
  const [saved, setSaved] = useState<string[]>([]);

  const q = query.trim().toLowerCase();
  const visible = items.filter(
    (item) => (tag === "All" || item.tag === tag) && `${item.title} ${item.meta}`.toLowerCase().includes(q),
  );

  const toggleSaved = (title: string) =>
    setSaved((list) => (list.includes(title) ? list.filter((t) => t !== title) : [...list, title]));

  return (
    <section id="gallery" className={SECTION_CLASS}>
      <div className="flex flex-col gap-5 @md:flex-row @md:items-end @md:justify-between">
        <SectionHeading eyebrow={heading.eyebrow} title={heading.title} />
        <label className="flex h-10 w-full items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-4 transition focus-within:border-[var(--accent)] @md:w-64">
          <Icon name="search" size={15} className="text-white/45" />
          <span className="sr-only">Search items</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search…"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/40"
          />
        </label>
      </div>

      <div role="group" aria-label="Filter by category" className="scrollbar-thin mt-6 flex gap-2 overflow-x-auto pb-1">
        {tags.map((t) => (
          <button
            key={t}
            type="button"
            aria-pressed={tag === t}
            onClick={() => setTag(t)}
            className={cn(
              "shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition duration-200",
              tag === t
                ? "border-[var(--accent)] bg-[var(--accent)] text-black"
                : "border-white/12 text-white/65 hover:border-white/35 hover:text-white",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-dashed border-white/15 p-8 text-center text-sm text-white/50">
          Nothing matches “{query}”. Try a different search.
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 @md:grid-cols-2 @xl:grid-cols-3">
          {visible.map((item) => {
            const inCart = cartItems.filter((t) => t === item.title).length;
            const isSaved = saved.includes(item.title);
            return (
              <li
                key={item.title}
                className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03] transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:shadow-[0_20px_40px_-24px_rgba(0,0,0,.9)]"
              >
                <div className="relative h-28 overflow-hidden">
                  <div
                    className="absolute inset-0 transition duration-500 group-hover:scale-110"
                    style={{
                      background:
                        "radial-gradient(120% 90% at 20% 10%, color-mix(in oklab, var(--accent) 45%, transparent), transparent 60%), linear-gradient(160deg, #161c24, #0a0d12)",
                    }}
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-black/50 px-2.5 py-1 text-[11px] font-semibold backdrop-blur">
                    {item.tag}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <h3 className="text-sm font-bold">{item.title}</h3>
                    <p className="mt-1 text-xs text-white/55">{item.meta}</p>
                  </div>
                  <div className="mt-auto flex items-center justify-between gap-2">
                    {item.price !== undefined ? (
                      <span className="text-base font-black tabular-nums">${item.price}</span>
                    ) : (
                      <span />
                    )}
                    {isStore ? (
                      <button
                        type="button"
                        onClick={() => onAddToCart(item.title)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 text-xs font-bold text-black transition duration-200 hover:brightness-110 active:scale-95"
                      >
                        <Icon name="cart" size={14} />
                        {inCart > 0 ? `Added · ${inCart}` : "Add to cart"}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleSaved(item.title)}
                        aria-pressed={isSaved}
                        aria-label={`${isSaved ? "Unsave" : "Save"} ${item.title}`}
                        className={cn(
                          "grid size-9 place-items-center rounded-full border transition duration-200 active:scale-90",
                          isSaved
                            ? "border-[var(--accent)] bg-[var(--accent)] text-black"
                            : "border-white/15 text-white/70 hover:border-white/40 hover:text-white",
                        )}
                      >
                        <Icon name="heart" size={15} fill={isSaved ? "currentColor" : "none"} />
                      </button>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ---------- Pricing ---------- */

export function Pricing() {
  const [yearly, setYearly] = useState(true);
  const [chosen, setChosen] = useState("Pro");

  return (
    <section id="pricing" className={SECTION_CLASS}>
      <div className="flex flex-col items-start gap-6 @md:flex-row @md:items-end @md:justify-between">
        <SectionHeading eyebrow="Pricing" title="Simple plans that grow with you" />
        <div role="group" aria-label="Billing period" className="flex items-center rounded-full border border-white/12 bg-white/[0.04] p-1">
          {(["Monthly", "Yearly"] as const).map((period) => {
            const selected = (period === "Yearly") === yearly;
            return (
              <button
                key={period}
                type="button"
                aria-pressed={selected}
                onClick={() => setYearly(period === "Yearly")}
                className={cn(
                  "flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold transition duration-200",
                  selected ? "bg-white text-black" : "text-white/60 hover:text-white",
                )}
              >
                {period}
                {period === "Yearly" && <span className="rounded-full bg-[var(--accent)] px-1.5 py-0.5 text-[9px] text-black">-20%</span>}
              </button>
            );
          })}
        </div>
      </div>

      <ul className="mt-10 grid gap-4 @md:grid-cols-3">
        {PLANS.map((plan) => {
          const price = yearly ? plan.yearly : plan.monthly;
          const isChosen = chosen === plan.name;
          return (
            <li
              key={plan.name}
              className={cn(
                "relative flex flex-col rounded-2xl border p-6 transition duration-300 hover:-translate-y-1",
                plan.popular ? "border-[var(--accent)] bg-white/[0.05]" : "border-white/10 bg-white/[0.03] hover:border-white/25",
              )}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-6 rounded-full bg-[var(--accent)] px-3 py-1 text-[11px] font-black text-black">
                  Most popular
                </span>
              )}
              <h3 className="text-sm font-bold">{plan.name}</h3>
              <p className="mt-1 text-xs text-white/55">{plan.blurb}</p>
              <p className="mt-5 flex items-baseline gap-1">
                <span className="text-4xl font-black tabular-nums">{price === 0 ? "Free" : `$${price}`}</span>
                {price !== 0 && <span className="text-sm text-white/50">/mo</span>}
              </p>
              <ul className="mt-5 flex flex-1 flex-col gap-2.5">
                {plan.perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2 text-sm text-white/75">
                    <Icon name="check" size={15} className="text-[var(--accent)]" />
                    {perk}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                aria-pressed={isChosen}
                onClick={() => setChosen(plan.name)}
                className={cn(
                  "mt-6 h-10 rounded-full text-sm font-bold transition duration-200 active:scale-95",
                  isChosen ? "bg-white text-black" : "border border-white/15 hover:border-white/40 hover:bg-white/10",
                )}
              >
                {isChosen ? "Selected" : `Choose ${plan.name}`}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Testimonials ---------- */

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const count = TESTIMONIALS.length;
  const current = TESTIMONIALS[index];

  return (
    <section id="testimonials" className={SECTION_CLASS}>
      <SectionHeading eyebrow="Loved by teams" title="What people say" />
      <figure className="mt-10 rounded-3xl border border-white/10 bg-white/[0.03] p-6 @md:p-10">
        <div className="flex gap-1 text-[var(--accent)]" role="img" aria-label="Rated 5 out of 5">
          {Array.from({ length: 5 }, (_, i) => (
            <Icon key={i} name="star" size={16} fill="currentColor" />
          ))}
        </div>
        <blockquote key={index} className="quote-in mt-5 text-xl font-semibold leading-snug tracking-tight @md:text-3xl">
          <p>“{current.quote}”</p>
        </blockquote>
        <figcaption className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold">{current.name}</p>
            <p className="text-xs text-white/50">{current.role}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5" role="group" aria-label="Choose testimonial">
              {TESTIMONIALS.map((t, i) => (
                <button
                  key={t.name}
                  type="button"
                  aria-label={`Show testimonial ${i + 1}`}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    i === index ? "w-6 bg-[var(--accent)]" : "w-1.5 bg-white/25 hover:bg-white/50",
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Previous testimonial"
              onClick={() => setIndex((i) => (i - 1 + count) % count)}
              className="grid size-10 place-items-center rounded-full border border-white/15 transition duration-200 hover:border-white/40 hover:bg-white/10 active:scale-90"
            >
              <Icon name="chevron-left" size={16} />
            </button>
            <button
              type="button"
              aria-label="Next testimonial"
              onClick={() => setIndex((i) => (i + 1) % count)}
              className="grid size-10 place-items-center rounded-full border border-white/15 transition duration-200 hover:border-white/40 hover:bg-white/10 active:scale-90"
            >
              <Icon name="chevron-right" size={16} />
            </button>
          </div>
        </figcaption>
      </figure>
    </section>
  );
}

/* ---------- Contact form with validation ---------- */

interface ContactForm {
  name: string;
  email: string;
  message: string;
}

type ContactErrors = Partial<Record<keyof ContactForm, string>>;

const EMPTY_FORM: ContactForm = { name: "", email: "", message: "" };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function Contact({ spec }: SectionProps) {
  const [form, setForm] = useState<ContactForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [sentTo, setSentTo] = useState<string | null>(null);

  const update = (key: keyof ContactForm) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next: ContactErrors = {};
    if (!form.name.trim()) next.name = "Please add your name.";
    if (!EMAIL_PATTERN.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (form.message.trim().length < 10) next.message = "Add at least 10 characters so we can help.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSentTo(form.email.trim());
    setForm(EMPTY_FORM);
  };

  const invalidClass = (key: keyof ContactForm) => (errors[key] ? "border-rose-400/70" : "border-white/12");

  return (
    <section id="contact" className={SECTION_CLASS}>
      <div className="grid gap-10 @md:grid-cols-2 @md:items-start">
        <div>
          <SectionHeading
            eyebrow="Get in touch"
            title={`Talk to the team behind ${spec.name}`}
            body="Tell us what you're building. We reply within one business day."
          />
        </div>

        {sentTo ? (
          <div role="status" className="flex flex-col items-start gap-4 rounded-3xl border border-[var(--accent)] bg-white/[0.04] p-6 @md:p-8">
            <span className="grid size-11 place-items-center rounded-full bg-[var(--accent)] text-black">
              <Icon name="check" size={20} />
            </span>
            <div>
              <p className="text-lg font-bold">Message sent</p>
              <p className="mt-1 text-sm text-white/60">We'll reply to {sentTo} within one business day.</p>
            </div>
            <button
              type="button"
              onClick={() => setSentTo(null)}
              className="h-10 rounded-full border border-white/15 px-4 text-sm font-semibold transition duration-200 hover:border-white/40 hover:bg-white/10"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-white/[0.03] p-6 @md:p-8">
            <Field id="contact-name" label="Name" error={errors.name}>
              <input
                id="contact-name"
                autoComplete="name"
                value={form.name}
                onChange={update("name")}
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "contact-name-error" : undefined}
                placeholder="Jordan Lee"
                className={cn(FIELD_BASE, invalidClass("name"))}
              />
            </Field>
            <Field id="contact-email" label="Email" error={errors.email}>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={update("email")}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "contact-email-error" : undefined}
                placeholder="you@company.com"
                className={cn(FIELD_BASE, invalidClass("email"))}
              />
            </Field>
            <Field id="contact-message" label="Message" error={errors.message}>
              <textarea
                id="contact-message"
                rows={4}
                value={form.message}
                onChange={update("message")}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                placeholder="We're launching a new product next month and need a site."
                className={cn(FIELD_BASE, "resize-none", invalidClass("message"))}
              />
            </Field>
            <button
              type="submit"
              className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--accent)] text-sm font-bold text-black transition duration-200 hover:brightness-110 active:scale-[.98]"
            >
              Send message
              <Icon name="send" size={15} />
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

/* ---------- Registry ---------- */

export const SECTIONS: Record<SectionId, ComponentType<SectionProps>> = {
  hero: Hero,
  stats: Stats,
  features: Features,
  gallery: Gallery,
  pricing: Pricing,
  testimonials: Testimonials,
  contact: Contact,
};
