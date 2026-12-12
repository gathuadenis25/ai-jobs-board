/**
 * Real open roles collected from the platforms' public job pages on 2026-12-12.
 * Loaded by `npm run db:seed` as manual listings so the site has real content on day one.
 * Platforms with a job feed (Alignerr, Outlier on Greenhouse) also sync automatically and
 * replace these with the live list. Review or hide any of them in Admin → Jobs.
 */
export type RealJob = {
  company: string;
  externalId: string;
  title: string;
  category: string;
  url: string;
  payMin?: number;
  payMax?: number;
  payUnit?: "hour" | "task";
  countries?: string[];
  summary: string;
  featured?: boolean;
};

const mercor = (id: string, path: string, title: string, category: string, summary: string, featured = false): RealJob => ({
  company: "Mercor",
  externalId: id,
  title,
  category,
  url: `https://work.mercor.com/jobs/${id}/${path}`,
  payMin: 40,
  payMax: 140,
  summary,
  featured,
});

const MERCOR_NOTE = "Remote, hourly contract with Mercor. Requires your own MacBook.";

export const REAL_JOBS: RealJob[] = [
  // Mercor: https://work.mercor.com/explore
  mercor("list_AAABofcib7nDRu3y2XdFEZNw", "software-engineering-brownfield-repos-ci-cd-cloud-infra-must-own-macbook", "Software Engineering (Brownfield Repos, CI/CD, Cloud & Infra)", "coding", `Work on real-world codebases, CI/CD pipelines and cloud infrastructure tasks to train frontier AI models. ${MERCOR_NOTE}`, true),
  mercor("list_AAABofcbjqcGs6bsQeZNdLm3", "medical-and-healthcare-must-own-macbook", "Medical and Healthcare Expert", "medicine", `Doctors, nurses and healthcare professionals evaluate and improve AI answers on clinical topics. ${MERCOR_NOTE}`, true),
  mercor("list_AAABofcbkKL5wpXzfAtOAKXF", "legal-compliance-must-own-macbook", "Legal & Compliance Expert", "law", `Lawyers and compliance professionals build and review legal reasoning tasks for AI models. ${MERCOR_NOTE}`),
  mercor("list_AAABofcbjf0kkd8nl9lPk7_M", "finance-deal-rooms-accounting-erp-bi-must-own-macbook", "Finance Expert (Deal Rooms, Accounting, ERP & BI)", "finance", `Finance and accounting professionals create realistic deal-room, accounting and BI tasks for AI training. ${MERCOR_NOTE}`),
  mercor("list_AAABofcbjQ5LWHBvliVGDo0S", "quant-trading-market-analytics-must-own-macbook", "Quant Trading & Market Analytics Expert", "finance", `Quants and traders design market analytics problems and check AI reasoning. ${MERCOR_NOTE}`),
  mercor("list_AAABofcbjzd6DwS3GRRA0bcA", "cybersecurity-reverse-engineering-must-own-macbook", "Cybersecurity & Reverse Engineering Expert", "coding", `Security engineers build and evaluate cybersecurity and reverse-engineering tasks for AI models. ${MERCOR_NOTE}`),
  mercor("list_AAABofcbjmitKQUACNFDIrEv", "recursive-self-improvement-rsi-ml-rl-research-eng-must-own-macbook", "ML / RL Research Engineer (Recursive Self-Improvement)", "coding", `Machine learning and reinforcement learning engineers work on research-grade AI training tasks. ${MERCOR_NOTE}`),
  mercor("list_AAABofcbjsKip_XMQKdBCreP", "biology-bioinformatics-medical-imaging-must-own-macbook", "Biology, Bioinformatics & Medical Imaging Expert", "science", `Biologists and bioinformaticians create and review expert-level science tasks for AI. ${MERCOR_NOTE}`),
  mercor("list_AAABofcbjnbKOW0Z6fBLnYxd", "materials-science-chemistry-physics-simulation-must-own-macbook", "Materials Science, Chemistry & Physics Simulation Expert", "science", `Scientists build simulation and chemistry problems that test AI models. ${MERCOR_NOTE}`),
  mercor("list_AAABofcbkDgiIuoxe1ZAyZq4", "astrophysics-high-energy-physics-plasma-fluids-must-own-macbook", "Astrophysics, High-Energy Physics & Fluids Expert", "science", `Physicists write and verify advanced physics problems for AI training. ${MERCOR_NOTE}`),
  mercor("list_AAABofcbjkdYncRWCDxIdJNr", "quantum-computing-algorithms-error-correction-circuits-control-must-own-macbook", "Quantum Computing Expert (Algorithms, Error Correction, Circuits)", "science", `Quantum computing specialists create and evaluate expert tasks for AI models. ${MERCOR_NOTE}`),
  mercor("list_AAABofciengQ5SgzKihAqqm3", "hardware-design-mechanical-cad-cae-bim-pcb-must-own-macbook", "Hardware Design Expert (CAD, CAE, BIM & PCB)", "science", `Mechanical and electronics engineers build CAD, CAE and PCB design tasks for AI. ${MERCOR_NOTE}`),
  mercor("list_AAABofcbjm27drKp6eNLVJSx", "creative-ui-ux-3-d-flagships-must-own-macbook", "Creative, UI/UX & 3D Designer", "writing", `Designers create UI/UX and 3D work samples and judge AI-generated designs. ${MERCOR_NOTE}`),
  mercor("list_AAABofcbjupzaGdCqQVJCZcf", "alignment-enterprise-saas-operations-must-own-macbook", "Alignment & Enterprise SaaS Operations", "generalist", `Operations professionals build realistic enterprise software workflows for AI agents. ${MERCOR_NOTE}`),
  { company: "Mercor", externalId: "list_AAABoWsjEohggV1F8gdLEoVO", title: "Retail Trader", category: "finance", url: "https://work.mercor.com/jobs/list_AAABoWsjEohggV1F8gdLEoVO/retail-trader", payMin: 400, payMax: 400, payUnit: "task", summary: "Experienced retail traders complete paid trading-analysis tasks for AI training. Paid per task." },

  // Alignerr (Labelbox): https://job-boards.greenhouse.io/alignerr — also synced automatically
  ...(
    [
      ["4775897007", "Software Engineer, LPC - AI Training"],
      ["4776073007", "Software Engineer, CMake - AI Training"],
      ["4774718007", "Software Engineer, GDScript - AI Training"],
      ["4775909007", "Software Engineer, HTML - AI Training"],
      ["4776085007", "Software Engineer, JSON - AI Training"],
    ] as const
  ).map(([id, title]): RealJob => ({
    company: "Alignerr",
    externalId: id,
    title,
    category: "coding",
    url: `https://job-boards.greenhouse.io/alignerr/jobs/${id}`,
    payMin: 15,
    payMax: 150,
    summary: "Freelance, remote. Review and correct AI-generated code, solve programming challenges and explain your reasoning. Pay depends on skills, experience and location.",
  })),

  // Outlier: https://job-boards.greenhouse.io/outlier — also synced automatically
  {
    company: "Outlier",
    externalId: "4553337005",
    title: "AI Training for Manufacturing, Logistics & Industrial",
    category: "generalist",
    url: "https://job-boards.greenhouse.io/outlier/jobs/4553337005",
    payMin: 12.25,
    payMax: 45,
    countries: ["US", "CA", "PR", "MX", "GB", "AU", "NZ", "AR"],
    summary: "Freelance, remote. Use your manufacturing, logistics or industrial experience to write and review AI training data.",
  },

  // AfterQuery: expert roles listed at https://experts.afterquery.com (pay is the advertised hourly equivalent)
  ...(
    [
      ["finance-expert", "Finance Expert", "finance", 175],
      ["quantitative-analyst-expert", "Quantitative Analyst Expert", "math", 175],
      ["bioinformatics-ml-expert", "Bioinformatics Machine Learning Expert", "science", 175],
      ["computational-materials-science-expert", "Computational Materials Science Expert", "science", 175],
      ["tax-attorney-expert", "Tax Attorney Expert", "law", 160],
      ["medical-md-expert", "Medical Doctor (MD) Expert", "medicine", 160],
      ["investment-banking-pe-expert", "Investment Banking / Private Equity Expert", "finance", 150],
      ["open-source-maintainer-expert", "Open Source Maintainer Expert", "coding", 150],
      ["ml-research-expert-benchmark", "ML Research Expert (Published First Author, Benchmark Authoring)", "coding", 150],
      ["contract-manager-negotiator", "Contract Manager / Negotiator", "law", 150],
    ] as const
  ).map(([id, title, category, pay]): RealJob => ({
    company: "AfterQuery",
    externalId: `aq-${id}`,
    title,
    category,
    url: "https://experts.afterquery.com",
    payMax: pay,
    summary: `Remote expert project with AfterQuery, paid up to about $${pay}/hr equivalent. You create expert-level problems and evaluations used to train and test frontier AI models.`,
  })),
];
