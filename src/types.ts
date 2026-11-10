export type Category = "landing" | "store" | "dashboard" | "portfolio" | "blog";
export type SectionId = "hero" | "stats" | "features" | "gallery" | "pricing" | "testimonials" | "contact";
export type AccentId = "amber" | "cyan" | "violet" | "emerald" | "rose";
export type Device = "phone" | "tablet" | "desktop";
export type Tab = "build" | "preview" | "templates" | "projects";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
}

export interface AppSpec {
  id: string;
  name: string;
  headline: string;
  subheadline: string;
  prompt: string;
  category: Category;
  accent: AccentId;
  sections: SectionId[];
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
}

export const ACCENTS: Record<AccentId, { label: string; hex: string }> = {
  amber: { label: "Amber", hex: "#f7b733" },
  cyan: { label: "Cyan", hex: "#3fd6ff" },
  violet: { label: "Violet", hex: "#a277ff" },
  emerald: { label: "Emerald", hex: "#34d399" },
  rose: { label: "Rose", hex: "#fb7185" },
};

export const SECTION_META: Record<SectionId, { label: string; hint: string }> = {
  hero: { label: "Hero", hint: "Headline and primary call to action" },
  stats: { label: "Stats", hint: "Key numbers, plus a live chart on dashboards" },
  features: { label: "Features", hint: "Three highlights with icons" },
  gallery: { label: "Gallery", hint: "Searchable, filterable items and cart" },
  pricing: { label: "Pricing", hint: "Plans with a monthly / yearly switch" },
  testimonials: { label: "Testimonials", hint: "Rotating customer quotes" },
  contact: { label: "Contact", hint: "Validated enquiry form" },
};

interface CategoryMeta {
  label: string;
  hint: string;
  defaultName: string;
  prompt: string;
  accent: AccentId;
  sections: SectionId[];
  cta: string;
  ctaTarget: SectionId;
  gradient: string;
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  landing: {
    label: "Landing page",
    hint: "Explains a product and captures leads.",
    defaultName: "Launchpad",
    prompt: "Landing page for a new product with a waitlist signup",
    accent: "amber",
    sections: ["hero", "features", "testimonials", "pricing", "contact"],
    cta: "Get started",
    ctaTarget: "contact",
    gradient: "from-amber-400/40 via-orange-500/10 to-transparent",
  },
  store: {
    label: "Online store",
    hint: "Product catalogue with search, filters and a working cart.",
    defaultName: "Corner Shop",
    prompt: "Online store with a product catalogue and cart",
    accent: "emerald",
    sections: ["hero", "gallery", "features", "testimonials", "contact"],
    cta: "Shop now",
    ctaTarget: "gallery",
    gradient: "from-emerald-400/40 via-teal-500/10 to-transparent",
  },
  dashboard: {
    label: "Analytics dashboard",
    hint: "KPIs and an interactive chart with time ranges.",
    defaultName: "Pulse",
    prompt: "SaaS analytics dashboard with revenue and user metrics",
    accent: "cyan",
    sections: ["hero", "stats", "gallery", "contact"],
    cta: "Open dashboard",
    ctaTarget: "stats",
    gradient: "from-cyan-400/40 via-sky-500/10 to-transparent",
  },
  portfolio: {
    label: "Portfolio",
    hint: "Filterable project showcase with a contact form.",
    defaultName: "Studio Field",
    prompt: "Portfolio for a product designer with filterable case studies",
    accent: "violet",
    sections: ["hero", "gallery", "stats", "testimonials", "contact"],
    cta: "View work",
    ctaTarget: "gallery",
    gradient: "from-violet-400/40 via-purple-500/10 to-transparent",
  },
  blog: {
    label: "Blog",
    hint: "Searchable articles and a newsletter signup.",
    defaultName: "The Ledger",
    prompt: "Blog about AI tools with searchable articles",
    accent: "rose",
    sections: ["hero", "gallery", "features", "contact"],
    cta: "Read latest",
    ctaTarget: "gallery",
    gradient: "from-rose-400/40 via-pink-500/10 to-transparent",
  },
};
