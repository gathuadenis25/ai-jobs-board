export const SITE = {
  name: "Expertly",
  domain: "expertly.jobs",
  tagline: "Paid AI training work for experts",
  description:
    "Find open, paid AI training jobs from Mercor, micro1, Outlier, Alignerr, AfterQuery and more. Remote roles for coders, writers, scientists, doctors, lawyers and language experts, updated every hour.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  twitter: "",
};

export const CATEGORIES = [
  { slug: "coding", name: "Coding & Software", icon: "Code2", keywords: ["software", "engineer", "developer", "coding", "python", "javascript", "typescript", "java", "rust", "golang", "c++", "sql", "swe", "programming", "full stack", "backend", "frontend", "devops", "data scientist", "machine learning"] },
  { slug: "math", name: "Math & Statistics", icon: "Sigma", keywords: ["math", "mathematic", "statistic", "actuar", "quantitative", "physics olympiad", "calculus", "algebra"] },
  { slug: "science", name: "Science & Research", icon: "FlaskConical", keywords: ["physics", "chemistry", "biology", "phd", "scientist", "research", "stem", "genetic", "neuroscience", "astronomy", "engineering"] },
  { slug: "medicine", name: "Medicine & Health", icon: "Stethoscope", keywords: ["doctor", "physician", "medical", "nurse", "nursing", "pharma", "clinical", "health", "radiolog", "dentist", "veterinar", "psychiat", "psycholog", "therapist", "md "] },
  { slug: "law", name: "Law & Legal", icon: "Scale", keywords: ["lawyer", "legal", "attorney", "law", "paralegal", "jd", "compliance"] },
  { slug: "finance", name: "Finance & Business", icon: "LineChart", keywords: ["finance", "financial", "accountant", "accounting", "cpa", "investment", "banking", "consultant", "economist", "economics", "mba", "analyst", "tax"] },
  { slug: "writing", name: "Writing & Editing", icon: "PenLine", keywords: ["writer", "writing", "editor", "editing", "copywrit", "journalist", "content", "creative writing", "grammar", "proofread"] },
  { slug: "languages", name: "Languages & Translation", icon: "Languages", keywords: ["translator", "translation", "bilingual", "native", "linguist", "language", "spanish", "french", "german", "japanese", "korean", "chinese", "arabic", "hindi", "portuguese", "swahili", "italian", "localization"] },
  { slug: "audio-video", name: "Audio, Voice & Video", icon: "Mic", keywords: ["voice", "audio", "speech", "video", "music", "podcast", "transcription", "accent"] },
  { slug: "data-labeling", name: "Data Labeling & Annotation", icon: "Tags", keywords: ["annotat", "label", "tagging", "data entry", "image", "rater", "rating", "evaluator", "search quality"] },
  { slug: "generalist", name: "Generalist AI Training", icon: "Sparkles", keywords: ["ai trainer", "generalist", "rlhf", "prompt", "chatbot", "ai tutor", "model evaluation", "freelance"] },
] as const;

export type CategorySlug = (typeof CATEGORIES)[number]["slug"];

export function categoryName(slug: string) {
  return CATEGORIES.find((c) => c.slug === slug)?.name ?? "AI Training";
}

/** Countries that get their own landing page (strong search demand for remote USD work). */
export const COUNTRIES = [
  { code: "KE", slug: "kenya", name: "Kenya" },
  { code: "NG", slug: "nigeria", name: "Nigeria" },
  { code: "IN", slug: "india", name: "India" },
  { code: "PH", slug: "philippines", name: "the Philippines" },
  { code: "ZA", slug: "south-africa", name: "South Africa" },
  { code: "PK", slug: "pakistan", name: "Pakistan" },
  { code: "GH", slug: "ghana", name: "Ghana" },
  { code: "EG", slug: "egypt", name: "Egypt" },
  { code: "BR", slug: "brazil", name: "Brazil" },
  { code: "MX", slug: "mexico", name: "Mexico" },
  { code: "US", slug: "united-states", name: "the United States" },
  { code: "GB", slug: "united-kingdom", name: "the United Kingdom" },
  { code: "CA", slug: "canada", name: "Canada" },
  { code: "AU", slug: "australia", name: "Australia" },
  { code: "DE", slug: "germany", name: "Germany" },
  { code: "FR", slug: "france", name: "France" },
  { code: "ES", slug: "spain", name: "Spain" },
  { code: "ID", slug: "indonesia", name: "Indonesia" },
  { code: "VN", slug: "vietnam", name: "Vietnam" },
  { code: "BD", slug: "bangladesh", name: "Bangladesh" },
] as const;

export function guessCategory(text: string): CategorySlug {
  const t = ` ${text.toLowerCase()} `;
  let best: CategorySlug = "generalist";
  let bestScore = 0;
  for (const c of CATEGORIES) {
    let score = 0;
    for (const k of c.keywords) if (t.includes(k)) score += k.length > 4 ? 2 : 1;
    if (score > bestScore) {
      bestScore = score;
      best = c.slug;
    }
  }
  return best;
}
