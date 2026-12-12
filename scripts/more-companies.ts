/**
 * Extra companies from Lance's hiring list (DivulgaVagas export, Dec 2026).
 *
 * - AI-training platforms whose website we could confirm are published.
 * - Platforms we couldn't confirm, and big employers that hire remotely, start HIDDEN.
 *   Turn them on with the "Hidden / Published" switch in Admin → Companies.
 * - Employers with a public Greenhouse/Ashby/Lever board sync automatically, keeping
 *   remote roles only (sourceConfig.remoteOnly). Check Admin → Job sync after the first run:
 *   a red status means the board token needs fixing.
 */
type NewCompany = {
  name: string;
  website?: string;
  tagline: string;
  categories: string[];
  published: boolean;
  sourceType?: "greenhouse" | "ashby" | "lever";
  sourceToken?: string;
  note?: string;
};

const platform = (name: string, website: string | undefined, tagline: string, categories: string[], published = Boolean(website)): NewCompany => ({
  name,
  website,
  tagline,
  categories,
  published,
});

const employer = (name: string, website: string, sourceType: NewCompany["sourceType"], sourceToken: string, tagline: string): NewCompany => ({
  name,
  website,
  tagline,
  categories: ["coding"],
  published: false,
  sourceType,
  sourceToken,
});

export const MORE_COMPANIES: NewCompany[] = [
  // ---- AI training & data platforms ----
  platform("SuperAnnotate SME", "https://www.sme.careers", "SuperAnnotate's expert portal: paid annotation and evaluation work for subject-matter experts.", ["coding", "science", "medicine", "generalist"]),
  platform("Welo Data", "https://welodata.ai", "Welocalize's AI data arm, hiring raters, linguists and annotators worldwide.", ["languages", "data-labeling", "generalist"]),
  platform("RWS TrainAI", "https://www.rws.com/artificial-intelligence/train-ai-data-services/trainai-community/", "RWS's TrainAI community: data annotation, linguistic and AI evaluation projects.", ["languages", "data-labeling", "audio-video"]),
  platform("Babel Audio", "https://babel.audio", "Paid English conversation and speech recording work for training voice AI.", ["audio-video", "languages"]),
  platform("Claru", "https://claru.ai", "Data collection and labeling projects, including video, game and 3D data for AI.", ["data-labeling", "audio-video"]),
  platform("Perle Labs", "https://ats.rippling.com/perle/jobs", "Expert data labeling and audio/video data contribution projects.", ["data-labeling", "audio-video"]),
  platform("TELUS Digital AI", "https://www.telusdigital.com/solutions/ai-data-solutions", "Large AI data community: search rating, annotation and language projects.", ["data-labeling", "languages", "generalist"]),
  platform("Innodata", "https://innodata.com", "AI data engineering company hiring subject-matter experts and annotators.", ["data-labeling", "coding", "law", "medicine"]),
  platform("iMerit", "https://imerit.net", "AI data annotation company with expert and generalist remote projects.", ["data-labeling", "medicine", "generalist"]),
  platform("Appen", "https://appen.com", "One of the largest AI data platforms: rating, transcription and language projects.", ["data-labeling", "languages", "audio-video"]),
  platform("Surge AI", "https://surgehq.ai", "High-quality RLHF and data labeling for AI labs (also runs DataAnnotation).", ["writing", "coding", "generalist"]),
  platform("Shaip", "https://www.shaip.com", "AI training data company with audio, text and medical data projects.", ["audio-video", "medicine", "languages"]),
  platform("Sigma AI", "https://sigma.ai", "Data annotation and linguistic projects in many languages.", ["languages", "data-labeling"]),
  platform("OpenTrain AI", "https://www.opentrain.ai", "Marketplace connecting freelance AI trainers and annotators with AI teams.", ["data-labeling", "generalist"]),
  platform("DATAmundi", "https://datamundi.ai", "Multilingual AI data services: annotation, evaluation and linguistic work.", ["languages", "data-labeling"]),
  // Seen in the list, website not confirmed yet: hidden until you add it.
  platform("Anyone AI", undefined, "AI training specialist and data annotation roles.", ["data-labeling", "generalist"]),
  platform("Rise Data Labs", undefined, "AI training specialists for coding, data and domain expertise.", ["coding", "generalist"]),
  platform("Lifted (Upwork)", undefined, "Upwork's AI training talent programme.", ["generalist"]),
  platform("Sovrano AI", undefined, "Expert AI training sprints in finance, data science and cybersecurity.", ["finance", "coding"]),
  platform("RemoExperts", undefined, "Remote expert AI training projects.", ["generalist"]),
  platform("Terac", undefined, "AI training and evaluation projects.", ["generalist"]),
  platform("Aligned Labs", undefined, "AI alignment and evaluation projects.", ["generalist"]),
  platform("TransPerfect DataForce", undefined, "TransPerfect's AI data community: language and data collection projects.", ["languages", "data-labeling"]),

  // ---- Employers hiring remotely (hidden by default, remote roles only) ----
  employer("Anthropic", "https://www.anthropic.com", "greenhouse", "anthropic", "AI safety company building Claude."),
  employer("OpenAI", "https://openai.com", "ashby", "openai", "AI research and deployment company behind ChatGPT."),
  employer("Scale AI", "https://scale.com", "greenhouse", "scaleai", "AI data and evaluation company (runs Outlier)."),
  employer("xAI", "https://x.ai", "greenhouse", "xai", "AI company building Grok."),
  employer("Cohere", "https://cohere.com", "ashby", "cohere", "Enterprise AI models and platform."),
  employer("Perplexity", "https://www.perplexity.ai", "ashby", "perplexity", "AI answer engine."),
  employer("GitLab", "https://about.gitlab.com", "greenhouse", "gitlab", "All-remote DevSecOps platform."),
  employer("Cloudflare", "https://www.cloudflare.com", "greenhouse", "cloudflare", "Connectivity cloud and security."),
  employer("Stripe", "https://stripe.com", "greenhouse", "stripe", "Payments infrastructure for the internet."),
  employer("Databricks", "https://www.databricks.com", "greenhouse", "databricks", "Data and AI platform."),
  employer("Coinbase", "https://www.coinbase.com", "greenhouse", "coinbase", "Remote-first crypto exchange."),
  employer("Reddit", "https://www.redditinc.com", "greenhouse", "reddit", "Online communities platform."),
  employer("Vercel", "https://vercel.com", "greenhouse", "vercel", "Frontend cloud platform."),
  employer("Elastic", "https://www.elastic.co", "greenhouse", "elastic", "Distributed-by-design search and observability company."),
  employer("Canonical", "https://canonical.com", "greenhouse", "canonical", "Remote-first company behind Ubuntu."),
  employer("Tailscale", "https://tailscale.com", "greenhouse", "tailscale", "Remote-first secure networking."),
  employer("MongoDB", "https://www.mongodb.com", "greenhouse", "mongodb", "Developer data platform."),
  employer("Dropbox", "https://www.dropbox.com", "greenhouse", "dropbox", "Virtual-first cloud content company."),
  employer("Figma", "https://www.figma.com", "greenhouse", "figma", "Collaborative design platform."),
  employer("Robinhood", "https://robinhood.com", "greenhouse", "robinhood", "Investing and trading app."),
  employer("Notion", "https://www.notion.com", "ashby", "notion", "Connected workspace for docs and projects."),
  employer("Ramp", "https://ramp.com", "ashby", "ramp", "Finance automation platform."),
  employer("TSMG", "https://tsmg.com", "lever", "tsmg", "Telecoms and technology consultancy with remote roles."),
];
