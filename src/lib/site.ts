export const SITE = {
  name: "Expertly",
  domain: "expertly.jobs",
  tagline: "Paid AI training work for experts",
  description:
    "Find open, paid AI training jobs from Mercor, micro1, Outlier, Alignerr, AfterQuery and more. Remote roles for coders, writers, scientists, doctors, lawyers and language experts, updated daily.",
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

/** Countries that get their own landing page (strong search demand for remote work). */
export const COUNTRIES = [
  // North America & Europe: highest pay rates, most US/UK-only projects
  { code: "US", slug: "united-states", name: "the United States", region: "na" },
  { code: "GB", slug: "united-kingdom", name: "the United Kingdom", region: "eu" },
  { code: "CA", slug: "canada", name: "Canada", region: "na" },
  { code: "AU", slug: "australia", name: "Australia", region: "oc" },
  { code: "NZ", slug: "new-zealand", name: "New Zealand", region: "oc" },
  { code: "IE", slug: "ireland", name: "Ireland", region: "eu" },
  { code: "DE", slug: "germany", name: "Germany", region: "eu" },
  { code: "FR", slug: "france", name: "France", region: "eu" },
  { code: "ES", slug: "spain", name: "Spain", region: "eu" },
  { code: "IT", slug: "italy", name: "Italy", region: "eu" },
  { code: "NL", slug: "netherlands", name: "the Netherlands", region: "eu" },
  { code: "PL", slug: "poland", name: "Poland", region: "eu" },
  { code: "PT", slug: "portugal", name: "Portugal", region: "eu" },
  { code: "SE", slug: "sweden", name: "Sweden", region: "eu" },
  // Africa
  { code: "KE", slug: "kenya", name: "Kenya", region: "af" },
  { code: "NG", slug: "nigeria", name: "Nigeria", region: "af" },
  { code: "ZA", slug: "south-africa", name: "South Africa", region: "af" },
  { code: "GH", slug: "ghana", name: "Ghana", region: "af" },
  { code: "EG", slug: "egypt", name: "Egypt", region: "af" },
  { code: "UG", slug: "uganda", name: "Uganda", region: "af" },
  { code: "TZ", slug: "tanzania", name: "Tanzania", region: "af" },
  { code: "RW", slug: "rwanda", name: "Rwanda", region: "af" },
  { code: "ET", slug: "ethiopia", name: "Ethiopia", region: "af" },
  { code: "MA", slug: "morocco", name: "Morocco", region: "af" },
  // Asia & Middle East
  { code: "IN", slug: "india", name: "India", region: "as" },
  { code: "PH", slug: "philippines", name: "the Philippines", region: "as" },
  { code: "PK", slug: "pakistan", name: "Pakistan", region: "as" },
  { code: "BD", slug: "bangladesh", name: "Bangladesh", region: "as" },
  { code: "ID", slug: "indonesia", name: "Indonesia", region: "as" },
  { code: "VN", slug: "vietnam", name: "Vietnam", region: "as" },
  { code: "MY", slug: "malaysia", name: "Malaysia", region: "as" },
  { code: "SG", slug: "singapore", name: "Singapore", region: "as" },
  { code: "JP", slug: "japan", name: "Japan", region: "as" },
  { code: "KR", slug: "south-korea", name: "South Korea", region: "as" },
  { code: "AE", slug: "uae", name: "the UAE", region: "as" },
  { code: "SA", slug: "saudi-arabia", name: "Saudi Arabia", region: "as" },
  { code: "TR", slug: "turkey", name: "Turkey", region: "as" },
  // Latin America
  { code: "BR", slug: "brazil", name: "Brazil", region: "la" },
  { code: "MX", slug: "mexico", name: "Mexico", region: "la" },
  { code: "AR", slug: "argentina", name: "Argentina", region: "la" },
  { code: "CO", slug: "colombia", name: "Colombia", region: "la" },
  { code: "CL", slug: "chile", name: "Chile", region: "la" },
  { code: "PE", slug: "peru", name: "Peru", region: "la" },
] as const;

export type Country = (typeof COUNTRIES)[number];

/** Short, honest local notes shown on each country page (unique content helps local SEO). */
export const REGION_TIPS: Record<Country["region"], string[]> = {
  na: [
    "Many of the best-paid projects ($40–$150/hr) are open only to US or Canadian residents, so you have the widest choice.",
    "Platforms usually pay by direct deposit, PayPal or Stripe. You're treated as an independent contractor, so set money aside for self-employment tax (US) or report it as business income (Canada).",
  ],
  eu: [
    "The UK and most of Europe qualify for most expert projects, and language projects pay extra for native speakers of German, French, Spanish, Italian and Dutch.",
    "Pay usually arrives in USD via PayPal, Wise or bank transfer. You're self-employed, so register and declare the income as your country requires.",
  ],
  oc: [
    "Australia and New Zealand are on most platforms' eligible lists, including many US-rate projects.",
    "Payments are usually in USD via PayPal or Wise. Declare the income as contractor or business income.",
  ],
  af: [
    "Expert roles (coding, medicine, law, finance, maths) are usually open worldwide, and language projects often look for Swahili, Yoruba, Hausa, Amharic, Zulu and Arabic speakers.",
    "Check how the platform pays before you start. PayPal, Payoneer and Wise work in most African countries, and some platforms pay through Deel.",
  ],
  as: [
    "Coding, maths and science roles are often open to applicants across Asia, and language projects pay well for Hindi, Tagalog, Bengali, Urdu, Japanese, Korean, Arabic and Indonesian.",
    "Most platforms pay in USD through PayPal, Payoneer or Wise. Confirm your country is supported before onboarding.",
  ],
  la: [
    "Spanish and Portuguese native speakers are in steady demand, and expert roles are often open across Latin America.",
    "Pay arrives in USD via PayPal, Payoneer or Wise, which helps protect against local currency swings.",
  ],
};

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
