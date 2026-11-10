import {
  ACCENTS,
  CATEGORY_META,
  SECTION_META,
  type AccentId,
  type AppSpec,
  type Category,
  type ChatMessage,
  type SectionId,
} from "../types";

export function newId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function createMessage(role: ChatMessage["role"], text: string): ChatMessage {
  return { id: newId(), role, text };
}

export function titleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map((word) => (word === word.toUpperCase() ? word : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()))
    .join(" ");
}

const STOP_WORDS = new Set([
  "a", "an", "the", "for", "with", "to", "and", "of", "my", "i", "want", "build", "create", "make", "me",
  "app", "website", "site", "page", "web", "that", "which", "named", "called", "please", "some", "new",
  "simple", "our", "your", "using",
]);

// Order matters: more specific intents are checked before generic nouns like "product".
const CATEGORY_RULES: [Category, RegExp][] = [
  ["portfolio", /\b(portfolio|photograph\w*|designer|artist|resume|cv|freelanc\w*|showcase|agency|studio)\b/i],
  ["blog", /\b(blog|news|articles?|writing|writer|journal|magazine|newsletter|posts?)\b/i],
  ["dashboard", /\b(dashboards?|analytics|admin|crm|metrics|kpis?|saas|reports?|tracker)\b/i],
  ["store", /\b(shop|store|products?|sell|selling|ecommerce|e-commerce|cart|checkout|menu|orders?|ordering|bakery|cafe|coffee)\b/i],
];

const COLOR_RULES: [AccentId, RegExp][] = [
  ["amber", /\b(amber|gold|golden|yellow|orange)\b/i],
  ["cyan", /\b(cyan|blue|teal|sky|aqua)\b/i],
  ["violet", /\b(violet|purple|indigo|lavender)\b/i],
  ["emerald", /\b(emerald|green|mint)\b/i],
  ["rose", /\b(rose|red|pink|coral)\b/i],
];

const SECTION_RULES: [SectionId, RegExp][] = [
  ["hero", /\b(hero|headline|banner|intro)\b/i],
  ["stats", /\b(stats?|metrics|numbers|kpis?)\b/i],
  ["features", /\b(features?|benefits|highlights|services)\b/i],
  ["gallery", /\b(gallery|products?|projects?|posts?|articles?|items|catalog(ue)?|work|case studies)\b/i],
  ["pricing", /\b(pricing|prices?|plans?|tiers?)\b/i],
  ["testimonials", /\b(testimonials?|reviews?|quotes?|social proof)\b/i],
  ["contact", /\b(contact|form|enquir(y|ies)|inquir(y|ies)|sign ?up|newsletter|waitlist)\b/i],
];

export function detectCategory(text: string): Category {
  return CATEGORY_RULES.find(([, re]) => re.test(text))?.[0] ?? "landing";
}

export function detectAccent(text: string): AccentId | undefined {
  return COLOR_RULES.find(([, re]) => re.test(text))?.[0];
}

function findSection(text: string): SectionId | undefined {
  return SECTION_RULES.find(([, re]) => re.test(text))?.[0];
}

/** Inserts a section before the contact form (or at the end), without duplicates. */
export function insertSection(sections: SectionId[], id: SectionId): SectionId[] {
  if (sections.includes(id)) return sections;
  const next = [...sections];
  const contactIndex = next.indexOf("contact");
  if (contactIndex === -1 || id === "contact") next.push(id);
  else next.splice(contactIndex, 0, id);
  return next;
}

function deriveName(prompt: string, category: Category): string {
  const quoted = prompt.match(/["“”']([^"“”']{2,40})["“”']/);
  if (quoted) return titleCase(quoted[1]);

  const named = prompt.match(
    /\b(?:called|named)\s+([A-Za-z0-9][\w&' -]{1,30}?)(?=\s+(?:with|that|for|and|which|using)\b|[.,!?]|$)/i,
  );
  if (named) return titleCase(named[1]);

  const words = prompt
    .replace(/[^A-Za-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word && !STOP_WORDS.has(word.toLowerCase()))
    .slice(0, 2);

  return words.length > 0 ? titleCase(words.join(" ")) : CATEGORY_META[category].defaultName;
}

function toHeadline(text: string): string {
  const cleaned = text.replace(/\s+/g, " ").replace(/[.!?]+$/, "").trim();
  const sentence = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  if (sentence.length <= 72) return sentence;
  return `${sentence.slice(0, 69).replace(/\s+\S*$/, "")}…`;
}

interface GenerateOptions {
  category?: Category;
  name?: string;
}

/** Turns a plain-language prompt into an editable app project. */
export function generateSpec(prompt: string, options: GenerateOptions = {}): AppSpec {
  const text = prompt.trim();
  const category = options.category ?? detectCategory(text);
  const meta = CATEGORY_META[category];
  const mentioned = SECTION_RULES.filter(([, re]) => re.test(text)).map(([id]) => id);
  const sections = mentioned.reduce(insertSection, [...meta.sections]);
  const name = options.name ?? deriveName(text, category);
  const now = Date.now();

  return {
    id: newId(),
    name,
    headline: toHeadline(text),
    subheadline: `A ${meta.label.toLowerCase()} built from your prompt. Edit the copy, reorder sections, and check every device in the live preview.`,
    prompt: text,
    category,
    accent: detectAccent(text) ?? meta.accent,
    sections,
    messages: [
      createMessage("user", text),
      createMessage(
        "assistant",
        `Done. I built ${name} as a ${meta.label.toLowerCase()} with ${sections.length} sections. Try “add pricing”, “remove stats” or “make it violet”.`,
      ),
    ],
    createdAt: now,
    updatedAt: now,
  };
}

export function templateSpec(category: Category): AppSpec {
  const meta = CATEGORY_META[category];
  return generateSpec(meta.prompt, { category, name: meta.defaultName });
}

const CREATE_PATTERN = /^(build|create|design|generate|make (a|an|me)\b|i want|i need|new|give me)\b/i;
const VERB_PATTERN = /^(add|include|show|remove|delete|hide|drop)\b/i;
const ADDING_VERBS = new Set(["add", "include", "show"]);
const ACCENT_CONTEXT = /\b(theme|accent|colou?r|make it|switch to|change to|set to|use)\b/i;
const RENAME_PATTERN = /^(?:rename(?: it)?(?: to)?|call it)\s+["“”']?(.+?)["“”']?$/i;

export interface CommandResult {
  patch: Partial<AppSpec>;
  reply: string;
}

/**
 * Interprets short edit commands ("add pricing", "remove stats", "make it violet")
 * against the active project. Returns null when the text should create a new app.
 */
export function parseCommand(text: string, spec: AppSpec): CommandResult | null {
  const input = text.trim();
  if (!input || CREATE_PATTERN.test(input)) return null;

  const clauses = input.split(/\s*(?:,|;| and | then )\s*/i).filter(Boolean);
  let sections = spec.sections;
  let accent = spec.accent;
  let name = spec.name;
  const changes: string[] = [];

  for (const clause of clauses) {
    const verb = clause.match(VERB_PATTERN)?.[1].toLowerCase();

    if (verb) {
      const id = findSection(clause);
      if (!id) continue;

      if (ADDING_VERBS.has(verb)) {
        if (sections.includes(id)) {
          changes.push(`${SECTION_META[id].label} was already on the page`);
        } else {
          sections = insertSection(sections, id);
          changes.push(`added ${SECTION_META[id].label.toLowerCase()}`);
        }
      } else if (id === "hero") {
        changes.push("kept the hero, since every app needs one");
      } else if (sections.includes(id)) {
        sections = sections.filter((section) => section !== id);
        changes.push(`removed ${SECTION_META[id].label.toLowerCase()}`);
      }
      continue;
    }

    const rename = clause.match(RENAME_PATTERN);
    if (rename) {
      name = titleCase(rename[1]);
      changes.push(`renamed it to ${name}`);
      continue;
    }

    const color = detectAccent(clause);
    if (color && ACCENT_CONTEXT.test(clause)) {
      accent = color;
      changes.push(`switched the accent to ${ACCENTS[color].label.toLowerCase()}`);
    }
  }

  if (changes.length === 0) return null;

  return {
    patch: { sections, accent, name },
    reply: `Done: ${changes.join(", ")}.`,
  };
}
