import type { IconName } from "../components/Icons";
import type { Category } from "../types";

export interface Item {
  title: string;
  tag: string;
  meta: string;
  price?: number;
}

export const ITEMS: Record<Category, Item[]> = {
  landing: [
    { title: "Northwind case study", tag: "Case study", meta: "Cut onboarding time by 40%" },
    { title: "Lumen rollout", tag: "Case study", meta: "Launched in six weeks across three teams" },
    { title: "Atlas migration", tag: "Case study", meta: "Zero downtime for two million users" },
  ],
  store: [
    { title: "Essentials Pack", tag: "Bundle", meta: "Everything you need to start", price: 48 },
    { title: "Canvas Tote", tag: "Accessories", meta: "Heavyweight 14 oz canvas", price: 26 },
    { title: "Ceramic Mug", tag: "Home", meta: "Matte glaze, dishwasher safe", price: 18 },
    { title: "Pro Notebook", tag: "Stationery", meta: "120 gsm dot-grid paper", price: 14 },
    { title: "Limited Hoodie", tag: "Apparel", meta: "A run of 300 pieces", price: 72 },
    { title: "Gift Card", tag: "Gift", meta: "Delivered by email in minutes", price: 50 },
  ],
  dashboard: [
    { title: "Revenue report", tag: "Finance", meta: "Updated four minutes ago" },
    { title: "Churn analysis", tag: "Growth", meta: "Three cohorts flagged" },
    { title: "Team activity", tag: "Operations", meta: "Twelve members online" },
    { title: "Support queue", tag: "Support", meta: "Median reply in 18 minutes" },
  ],
  portfolio: [
    { title: "Brand identity", tag: "Design", meta: "Identity system for a fintech" },
    { title: "Mobile banking UI", tag: "Product", meta: "Onboarding and dashboard" },
    { title: "Editorial layout", tag: "Print", meta: "48-page annual report" },
    { title: "Web platform", tag: "Web", meta: "Marketing site and CMS" },
    { title: "Motion showreel", tag: "Motion", meta: "90-second product film" },
    { title: "Packaging suite", tag: "Print", meta: "Six SKUs, one system" },
  ],
  blog: [
    { title: "Getting started with prompts", tag: "Guide", meta: "6 min read" },
    { title: "Designing faster dashboards", tag: "Design", meta: "8 min read" },
    { title: "Accessible forms, step by step", tag: "Engineering", meta: "5 min read" },
    { title: "Shipping weekly with small teams", tag: "Product", meta: "7 min read" },
    { title: "Five patterns for empty states", tag: "Design", meta: "4 min read" },
  ],
};

export const GALLERY_TITLES: Record<Category, { eyebrow: string; title: string }> = {
  landing: { eyebrow: "Proof", title: "Customer stories" },
  store: { eyebrow: "Catalogue", title: "Shop the collection" },
  dashboard: { eyebrow: "Reports", title: "Recent reports" },
  portfolio: { eyebrow: "Selected work", title: "Projects I'm proud of" },
  blog: { eyebrow: "Journal", title: "Latest articles" },
};

export const STATS: Record<Category, { label: string; value: string; delta: string }[]> = {
  landing: [
    { label: "Teams onboard", value: "2,300+", delta: "+18% this quarter" },
    { label: "Uptime", value: "99.9%", delta: "Last 30 days" },
    { label: "Countries", value: "46", delta: "+4 new" },
    { label: "Support", value: "24/7", delta: "Live chat" },
  ],
  store: [
    { label: "Orders today", value: "128", delta: "+12% vs. last week" },
    { label: "Average order", value: "$42", delta: "+3%" },
    { label: "Customers", value: "3,910", delta: "+7%" },
    { label: "Rating", value: "4.9", delta: "842 reviews" },
  ],
  dashboard: [
    { label: "Revenue", value: "$48,290", delta: "+8.2%" },
    { label: "Active users", value: "12,480", delta: "+4.1%" },
    { label: "Conversion", value: "4.8%", delta: "+0.6 pts" },
    { label: "Churn", value: "1.2%", delta: "-0.3 pts" },
  ],
  portfolio: [
    { label: "Projects shipped", value: "64", delta: "Across 9 industries" },
    { label: "Clients", value: "28", delta: "70% repeat" },
    { label: "Awards", value: "9", delta: "Since 2019" },
    { label: "Years", value: "8", delta: "Independent" },
  ],
  blog: [
    { label: "Monthly readers", value: "84k", delta: "+11%" },
    { label: "Articles", value: "212", delta: "+6 a month" },
    { label: "Subscribers", value: "12.4k", delta: "+2.3%" },
    { label: "Average read", value: "6 min", delta: "Steady" },
  ],
};

export type RangeId = "7d" | "30d" | "90d";

export const RANGES: { id: RangeId; label: string; points: number; seed: number }[] = [
  { id: "7d", label: "7D", points: 7, seed: 2 },
  { id: "30d", label: "30D", points: 15, seed: 5 },
  { id: "90d", label: "90D", points: 13, seed: 9 },
];

/** Deterministic pseudo-data so the chart looks the same on every render. */
export function series(points: number, seed: number): number[] {
  return Array.from({ length: points }, (_, i) => {
    const wave = Math.abs(Math.sin((i + seed) * 0.7));
    const jitter = (i * 37 + seed * 13) % 19;
    return Math.round(40 + wave * 40 + jitter);
  });
}

export const FEATURES: { icon: IconName; title: string; body: string }[] = [
  { icon: "zap", title: "Prompt to prototype", body: "Describe the app in plain language and get a working layout in seconds." },
  { icon: "layers", title: "Editable sections", body: "Reorder, add or remove sections without touching any code." },
  { icon: "shield", title: "Ready to ship", body: "Accessible markup, responsive by default, and exportable as JSON." },
];

export const TESTIMONIALS = [
  { quote: "We went from idea to a clickable prototype before lunch.", name: "Maya Ortiz", role: "Founder, Harbor & Co" },
  { quote: "The live preview across devices saved us a week of review cycles.", name: "Jon Park", role: "Product lead, Relay" },
  { quote: "Clean output that was easy to hand off to engineering.", name: "Priya Shah", role: "Design manager, Northwind" },
];

export const PLANS: { name: string; monthly: number; yearly: number; blurb: string; perks: string[]; popular?: boolean }[] = [
  { name: "Starter", monthly: 0, yearly: 0, blurb: "For trying things out", perks: ["One live project", "All device previews", "JSON export"] },
  { name: "Pro", monthly: 19, yearly: 15, blurb: "For solo builders", perks: ["Unlimited projects", "Every section type", "Priority support"], popular: true },
  { name: "Team", monthly: 49, yearly: 39, blurb: "For shared work", perks: ["Everything in Pro", "Shared workspaces", "Review and comments"] },
];
