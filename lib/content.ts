/**
 * All portfolio content lives here. Every fact comes from Muhammad Farrukh's resume —
 * edit this file to update the site; components only render it.
 */

export const profile = {
  name: "Muhammad Farrukh",
  shortName: "Farrukh",
  monogram: "MF",
  title: "Technical Lead",
  subtitle: "Senior Full-Stack & AI Engineer",
  roles: ["Technical Lead", "Senior Full-Stack Engineer", "Backend & Cloud Architect", "AI Solutions Engineer"],
  statement:
    "I design, build and scale production-grade platforms — cloud-native systems, high-volume IoT pipelines and LLM-powered applications — and lead the cross-functional teams that ship them.",
  summary:
    "Technical Lead and Senior Full-Stack Software Engineer with 7+ years of experience designing, building and scaling production-grade web applications, cloud-native platforms, distributed systems and AI-powered solutions across renewable energy, IoT, SaaS, healthcare, travel and e-commerce.",
  email: "farrukh.dev00@gmail.com",
  linkedin: "https://www.linkedin.com/in/muhammadfarrukh-dev/",
  // Add your GitHub profile URL here to show GitHub links across the site.
  github: "",
  /**
   * Contact form endpoint (Formspree or any service that accepts a JSON POST).
   * Create a free form at https://formspree.io, copy its endpoint (https://formspree.io/f/xxxxxxxx) and
   * paste it here, or set NEXT_PUBLIC_FORM_ENDPOINT. While empty, "Send" opens the visitor's email app
   * with the message filled in, so the form still works.
   */
  formEndpoint: process.env.NEXT_PUBLIC_FORM_ENDPOINT || "https://formspree.io/f/xnpvvrjk",
  resumePdf: "/Muhammad-Farrukh-Resume.pdf",
  resumePreview: "/resume-preview.webp",
  // Set to a string (e.g. "Open to Staff & Lead roles") once confirmed; hidden while empty.
  // Public site URL — used for canonical links, sitemap and social cards. Override with NEXT_PUBLIC_SITE_URL.
  availability: "Open to new roles · available now",
};

/** Site switches. Set `themeStudio: false` once you have chosen your final palette. */
export const siteSettings = {
  themeStudio: true,
  /** Right-hand hero card — one of the ids in HERO_VISUALS (components/hero/HeroVisual.tsx). */
  heroVisual: "orbit" as import("@/components/hero/HeroVisual").HeroVisualId,
  /** Show the switcher under the hero card (for reviewing the options). Set false before launch. */
  heroVisualSwitcher: true,

  /** Show dummy "SAMPLE: …" content (tagged on the page). Set false to hide every placeholder before launch. */
  showPlaceholders: false,
  /** "light" = gentle Lenis smoothing (mouse wheel only); "off" = native browser scrolling. */
  smoothScroll: "light" as "light" | "off",
  /** Canonical origin. Set NEXT_PUBLIC_SITE_URL when you deploy (e.g. https://yourname.dev). */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
};

export const rotatingWords = [
  "event-driven platforms",
  "LLM & RAG pipelines",
  "IoT at scale",
  "engineering teams",
];

export const navItems = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "expertise", label: "Expertise" },
  { id: "projects", label: "Projects" },
  { id: "interfaces", label: "UI" },
  { id: "experience", label: "Experience" },
  { id: "architecture", label: "Architecture" },
  { id: "resume", label: "Resume" },
  { id: "contact", label: "Contact" },
] as const;

/**
 * UI prototypes: six fictional products, each with its own brand, layout, palette and type, built to
 * show how I design and build interfaces for the kinds of systems in the case studies. All names,
 * people, patients, sites and numbers inside them are invented sample data — none is a client
 * product or a production screenshot. `slug` links a prototype to its project and case study;
 * remove an entry to hide it.
 */
export type Prototype = {
  id: string;
  /** Project slug(s) this prototype belongs to; it appears in each of those case studies. */
  slug: string | string[];
  product: string; name: string; kind: string; blurb: string; tryThis: string[];
  /** Optional starting screen per project slug, when one product covers several case studies. */
  tabs?: Record<string, string>;
  /** Shown on the stack bar instead of the related project's stack. */
  stack?: string[];
  /**
   * Per-screen "Production stack": the libraries and services Farrukh uses for that kind of screen in
   * production, all taken from his resume. The prototypes themselves are React + TypeScript with
   * hand-built SVG charts; the bar label says so on hover.
   */
  screenStack?: Record<string, string[]>;
};
export const protoSlugs = (u: Prototype) => (Array.isArray(u.slug) ? u.slug : [u.slug]);
export const prototypes: Prototype[] = [
  {
    id: "tessera",
    screenStack: {
      "energy": ["Next.js", "TypeScript", "TanStack Query", "Zustand", "Socket.IO", "Tailwind CSS"],
      "meetings": ["Next.js", "TypeScript", "Redux Toolkit", "TanStack Query", "Tailwind CSS", "Jest"],
      "ai": ["Next.js", "TypeScript", "TanStack Query", "Zustand", "RxJS", "Tailwind CSS"],
      "hospital": ["Next.js", "TypeScript", "Redux Toolkit", "MUI", "TanStack Query", "Cypress"],
      "charts": ["React", "TypeScript", "SVG charts", "Tailwind CSS", "Light / dark themes", "Jest"],
      "tables": ["React", "TypeScript", "TanStack Query", "Ant Design", "Zustand", "Jest"]
    },
    slug: ["solar-iot-platform", "ai-meeting-intelligence", "ai-platform", "healthcare-platform"],
    product: "Tessera",
    name: "Tessera · admin dashboards",
    kind: "Admin dashboard template",
    blurb: "A classic admin template with four dashboards — energy, meetings, AI platform and hospital — plus a chart library and data tables. KPI cards with sparklines, area, bar, stacked, donut, gauge, heatmap, treemap and funnel charts, light/dark mode and a theme customiser.",
    tryThis: ["Switch dashboards", "Change the date range", "Toggle a legend item", "Open Customise", "Sort a table"],
    tabs: { "solar-iot-platform": "energy", "ai-meeting-intelligence": "meetings", "ai-platform": "ai", "healthcare-platform": "hospital" },
    stack: ["React", "TypeScript", "Tailwind CSS", "SVG charts", "Responsive grid", "Light / dark themes"],
  },
  {
    id: "heliograph",
    screenStack: {
      "fleet": ["Next.js", "TanStack Query", "Socket.IO", "GraphQL", "AWS IoT Core", "MQTT"],
      "site": ["React", "Zustand", "WebSockets", "AWS Lambda", "Redis", "PostgreSQL"],
      "analytics": ["Next.js", "TypeScript", "TanStack Query", "GraphQL", "PostgreSQL", "Redis"],
      "alerts": ["React", "Redux Toolkit", "Socket.IO", "SQS", "CloudWatch", "Cognito"]
    },
    slug: "solar-iot-platform",
    product: "Heliograph",
    name: "Heliograph · solar operations",
    kind: "Industrial IoT & energy",
    blurb: "A map-first operations tool for a fictional solar fleet: find a site on the weather map, change how its trackers run, inspect a single controller, read tracking and wind against stow thresholds, and work the alert feed.",
    tryThis: ["Open a site from the map", "Switch the operating mode", "Click a tracker row", "Change the chart period"],
  },
  {
    id: "cadence",
    screenStack: {
      "m1": ["Next.js", "TanStack Query", "Zustand", "NestJS", "Azure AI Foundry", "PostgreSQL"],
      "actions": ["React", "Redux Toolkit", "TanStack Query", "NestJS", "Azure Service Bus", "PostgreSQL"],
      "search": ["Next.js", "TanStack Query", "NestJS", "pgvector", "PostgreSQL", "Azure AI Foundry"],
      "analytics": ["Next.js", "TypeScript", "TanStack Query", "NestJS", "PostgreSQL", "Jest"]
    },
    slug: "ai-meeting-intelligence",
    product: "Cadence",
    name: "Cadence · meeting intelligence",
    kind: "AI meeting assistant",
    blurb: "A reading-first meeting library: play a meeting and follow the transcript, jump from an action, decision or risk to the moment it was said, see who spoke, and search every meeting at once. AI notes are labelled for review.",
    tryThis: ["Press play", "Jump to an action", "Search “camera”", "Open Insights"],
  },
  {
    id: "corpus",
    screenStack: {
      "playground": ["Next.js", "Zustand", "TanStack Query", "NestJS", "pgvector", "Azure AI Foundry"],
      "kb": ["React", "TanStack Query", "NestJS", "Azure Service Bus", "Azure Blob Storage", "pgvector"],
      "evals": ["Next.js", "TypeScript", "TanStack Query", "NestJS", "PostgreSQL", "Jest"]
    },
    slug: "ai-meeting-intelligence",
    product: "Corpus",
    name: "Corpus · retrieval lab",
    kind: "Enterprise RAG",
    blurb: "A lab bench for retrieval: run a query through embed, keyword and vector search, fusion, rerank and grounded generation. Move the hybrid weight or top-k and watch the ranking — and the answer's citations — change.",
    tryThis: ["Drag the α slider", "Set top-k to 1", "Turn off rerank", "Ingest a document"],
  },
  {
    id: "relay",
    screenStack: {
      "canvas": ["Next.js", "Zustand", "Socket.IO", "NestJS", "MCP", "A2A"],
      "retry": ["React", "RxJS", "Socket.IO", "NestJS", "Azure Service Bus", "PostgreSQL"],
      "blocked": ["Next.js", "TanStack Query", "NestJS", "Row-level security", "OAuth 2.1", "MCP"],
      "runs": ["Next.js", "TypeScript", "TanStack Query", "NestJS", "Prisma", "PostgreSQL"],
      "approvals": ["React", "Redux Toolkit", "TanStack Query", "NestJS", "Microsoft Graph", "PostgreSQL"]
    },
    slug: "ai-platform",
    product: "Relay",
    name: "Relay · agent orchestration",
    kind: "Multi-agent AgentOps",
    blurb: "A workflow canvas for a team of agents: run a vendor-onboarding flow, see a tool fail and retry, approve or reject a risky write, and watch a permission rule block an email. Every step lands on a trace.",
    tryThis: ["Approve or reject", "Run “Tool failure”", "Inspect an agent", "Open Runs"],
  },
  {
    id: "runway",
    screenStack: {
      "release": ["Next.js", "TanStack Query", "Socket.IO", "Terraform", "Jest", "Cypress"],
      "blocked": ["React", "TanStack Query", "Prisma", "PostgreSQL", "Row-level security", "Jest"],
      "reliability": ["Next.js", "TypeScript", "TanStack Query", "CloudWatch", "Redis", "PostgreSQL"]
    },
    slug: "ai-platform",
    product: "Runway",
    name: "Runway · release control",
    kind: "Delivery & reliability platform",
    blurb: "A release pipeline with tenant-safety gates — scope check, real-Postgres tests, RLS coverage, build-before-migrate, canary — plus an advisory AI review and an error-budget view. Break a gate and see production stay put.",
    tryThis: ["Simulate the RLS mistake", "Read a gate's logs", "Switch to Reliability"],
  },
  {
    id: "meridian",
    screenStack: {
      "schedule": ["Next.js", "TanStack Query", "Zustand", "NestJS", "PostgreSQL", "Redis"],
      "summary": ["Next.js", "Redux Toolkit", "TanStack Query", "NestJS", "PostgreSQL", "Redis"],
      "info": ["React", "MUI", "TanStack Query", "NestJS", "Express", "PostgreSQL"],
      "insurance": ["Next.js", "TanStack Query", "NestJS", "Stripe", "PostgreSQL", "Redis"],
      "labs": ["Next.js", "TanStack Query", "SVG charts", "NestJS", "PostgreSQL", "Redis"],
      "meds": ["React", "Redux Toolkit", "TanStack Query", "NestJS", "Express", "PostgreSQL"],
      "notes": ["Next.js", "Zustand", "TanStack Query", "NestJS", "PostgreSQL", "Jest"]
    },
    slug: "healthcare-platform",
    product: "Meridian Chart",
    name: "Meridian Chart · clinical record",
    kind: "Healthcare information system",
    blurb: "A clinical record for fictional patients: allergies in the banner, problems, medications with allergy checks, labs with reference ranges and trends, symptom tracking, SOAP notes and a guided consultation. AI observations sit apart from the record and are never advice.",
    tryThis: ["Prescribe amoxicillin", "Record a symptom", "Click a lab result", "Start consultation"],
  },
];

/** Hero proof strip: the four numbers a recruiter should see first. Each one points at its evidence. */
export const heroProof: { value: string; label: string; target: { kind: "case" | "section"; id: string }; cta: string }[] = [
  { value: "30,000+", label: "IoT devices on my architecture", target: { kind: "case", id: "solar-iot-platform" }, cta: "Solar IoT case study" },
  { value: "3–4M", label: "telemetry messages a day", target: { kind: "case", id: "solar-iot-platform" }, cta: "Solar IoT case study" },
  { value: "10", label: "engineers led across five disciplines", target: { kind: "section", id: "leadership" }, cta: "How I lead" },
  { value: "98%", label: "faster APIs, ~10s → 200ms", target: { kind: "case", id: "healthcare-platform" }, cta: "Healthcare case study" },
];

export type Stat = { value: number; prefix?: string; suffix?: string; decimals?: number; label: string; display?: string };

export const stats: Stat[] = [
  { value: 7, suffix: "+", label: "years building production software" },
  { value: 10, label: "engineers led across five disciplines" },
  { value: 30000, suffix: "+", label: "IoT devices on an architecture I designed" },
  { value: 4, display: "3–4M", label: "telemetry messages processed daily" },
  { value: 60, suffix: "%+", label: "database performance improvement" },
  { value: 98, suffix: "%", label: "faster APIs — ~10s down to 200ms" },
];

export const philosophy = [
  {
    title: "Own the architecture, end to end",
    body: "API design, data modelling, CI/CD, testing and code review — I stay hands-on so the decisions I make survive contact with production.",
  },
  {
    title: "Fix the data path first",
    body: "My biggest wins came from the database: insert-only writes, stored procedures, indexing, caching and the right locking strategy.",
  },
  {
    title: "Standards over heroics",
    body: "Architecture reviews, PR standards and documentation so quality never depends on one person — across frontend, backend, embedded, DevOps and QA.",
  },
  {
    title: "AI is software, too",
    body: "Structured outputs, integration contracts, rate limiting, idempotency and quality evaluation behind every LLM feature.",
  },
];

export const aboutTimeline = [
  { year: "2020", label: "Software Engineer", org: "Bitnine Global" },
  { year: "2022", label: "Senior Software Engineer", org: "Devsinc" },
  { year: "2024", label: "Lead Software Engineer", org: "Futurenostics" },
  { year: "Now", label: "Tech Lead", org: "Terrasmart" },
];

export type Domain = {
  id: string;
  title: string;
  kicker: string;
  icon: "code" | "server" | "cloud" | "database" | "brain" | "network";
  headline: string;
  skills: string[];
  proof: string;
};

export const expertise: Domain[] = [
  {
    id: "frontend",
    title: "Frontend",
    kicker: "Interfaces that load fast and scale with the team",
    icon: "code",
    headline: "React, Next.js & TypeScript — from SSR to shared component libraries.",
    skills: ["React", "Next.js", "TypeScript", "JavaScript", "Angular", "Vue.js", "Redux Toolkit", "React Query", "Zustand", "RxJS", "Tailwind CSS", "MUI", "Ant Design"],
    proof: "Led frontend for a production Next.js platform and built reusable React component libraries used across projects.",
  },
  {
    id: "backend",
    title: "Backend",
    kicker: "Clean service boundaries, reliable APIs",
    icon: "server",
    headline: "Node.js, NestJS, Express, Python & FastAPI services built to stay maintainable.",
    skills: ["Node.js", "NestJS", "Express.js", "Python", "FastAPI", "Django", "REST", "GraphQL", "Apollo Server", "WebSockets", "Socket.IO", "RabbitMQ", "Apache Kafka", "JWT auth"],
    proof: "Defined controller, service and repository patterns on NestJS for enterprise applications and reviewed code across a team of 7.",
  },
  {
    id: "cloud",
    title: "Cloud & Infra",
    kicker: "Serverless and event-driven on AWS and Azure",
    icon: "cloud",
    headline: "AWS and Azure serverless, messaging and IoT — shipped through CI/CD.",
    skills: ["AWS Lambda", "SQS", "SNS", "AWS IoT Core", "EventBridge", "API Gateway", "EC2", "S3", "RDS", "CloudWatch", "IAM", "CloudFront", "Azure Functions", "Azure Service Bus", "Docker", "GitHub Actions", "GitLab CI/CD", "Vercel"],
    proof: "Designed the AWS IoT Core and MQTT architecture behind 400+ solar sites and 30,000+ devices.",
  },
  {
    id: "data",
    title: "Databases",
    kicker: "Where most performance is won or lost",
    icon: "database",
    headline: "PostgreSQL, Redis and MongoDB — designed, indexed and tuned under real load.",
    skills: ["PostgreSQL", "MySQL", "MongoDB", "DynamoDB", "Redis", "pgvector", "Prisma", "TypeORM", "Sequelize", "Database design", "Query optimisation"],
    proof: "60%+ PostgreSQL improvement with insert-only writes and Redis Pub/Sub; ~10s → 200ms APIs with stored procedures.",
  },
  {
    id: "ai",
    title: "AI Engineering",
    kicker: "LLMs in production, not in demos",
    icon: "brain",
    headline: "RAG, LLM pipelines and agentic workflows with the guardrails production needs.",
    skills: ["RAG", "LLM integration", "Azure AI Foundry", "Embeddings", "Semantic search", "pgvector", "Agentic AI", "AI agents", "MCP", "A2A", "Tool registries", "OAuth for agents", "Human-in-the-loop", "Prompt guardrails", "Prompt engineering", "Context engineering", "AI governance", "Model deployment & inference"],
    proof: "Designed a shared AI Core with assistant profiles, a tool registry, OAuth security, human approvals and tenant isolation — the in-app agent is built on it. Also owned meeting-intelligence pipelines (50–100 meeting transcripts a week) and RAG on pgvector.",
  },
  {
    id: "architecture",
    title: "Architecture",
    kicker: "Systems that scale and fail gracefully",
    icon: "network",
    headline: "Microservices, distributed and multi-tenant systems — secure by default.",
    skills: ["System design", "Distributed systems", "Event-driven architecture", "Serverless", "Microservices", "Multi-tenant SaaS", "Distributed locking", "Idempotency", "RBAC", "HIPAA-aligned", "SOC 2", "GDPR", "OWASP"],
    proof: "Split two all-in-one Lambdas into four SQS-backed services, each with its own dead-letter queue, for scalability and fault isolation.",
  },
];

export const marquee = [
  "TypeScript", "React", "Next.js", "Node.js", "NestJS", "Python", "FastAPI", "PostgreSQL", "Redis", "MongoDB",
  "AWS Lambda", "SQS", "IoT Core", "Azure", "Docker", "Kafka", "RabbitMQ", "GraphQL", "pgvector", "RAG", "Azure AI Foundry", "MCP", "A2A",
];

export type Project = {
  slug: string;
  index: string;
  company: string;
  period: string;
  title: string;
  tagline: string;
  description: string;
  role: string;
  art: "aiplatform" | "iot" | "rag" | "health" | "frontend";
  /** Architecture diagram id (from `architectures`) shown inside the case study. */
  archId?: string;
  /** Extra architecture diagrams for the same case study, switchable in place. */
  archMore?: string[];
  /** Honest delivery status, shown as badges. */
  status?: { label: string; state: "built" | "designed" }[];
  highlights: string[];
  outcomes: { value: string; label: string }[];
  stack: string[];
  caseStudy: {
    context: string;
    challenge: string[];
    /** Team, time, budget, legacy limits. */
    constraints?: string[];
    decisions: Decision[];
    /** How the change was rolled out or migrated. */
    rollout?: string[];
    /** How it was monitored in production. */
    monitoring?: string[];
    /** One thing that went wrong and how it was handled. */
    incident?: { what: string; handling: string };
    contributions: string[];
    results: string[];
    /** What I'd do differently next time. */
    differently?: string[];
  };
  /** AI systems only: quality, bad-output handling, cost/latency, human review, tenancy. */
  /** Title for the depth section when it isn't about AI (defaults to "AI engineering depth"). */
  depthTitle?: string;
  aiDepth?: { label: string; body: string; state?: "built" | "designed" }[];
  /** AI systems only: hard numbers and sanitised design artefacts. */
  aiEvidence?: {
    heading: string;
    metrics: { label: string; value: string; note?: string; state?: "built" | "designed" }[];
    artefacts?: Artefact[];
  };
};

/** A sanitised design artefact shown inside a case study. */
export type Artefact =
  | { id: string; tab: string; title: string; state: "built" | "designed"; caption: string; kind: "code"; lang: string; code: string }
  | { id: string; tab: string; title: string; state: "built" | "designed"; caption: string; kind: "sequence"; lanes: string[]; steps: { from: number; to: number; label: string; tone?: "approval" | "audit" | "deny" }[] }
  | { id: string; tab: string; title: string; state: "built" | "designed"; caption: string; kind: "boundary"; inside: { title: string; items: string[] }; gate: { title: string; items: string[] }; outside: { title: string; items: string[] } };

/** A decision with the alternatives that were on the table and what the choice cost. */
export type Decision = { title: string; body: string; options?: string[]; cost?: string };

export const projects: Project[] = [
  {
    slug: "solar-iot-platform",
    index: "01",
    company: "Terrasmart",
    period: "2024 — Present",
    title: "Solar IoT Telemetry Platform",
    tagline: "3–4 million messages a day from 30,000+ devices",
    description:
      "A real-time IoT platform that monitors and controls solar trackers at 400+ sites. Re-architected from two all-in-one Lambdas into four SQS-backed services, with insert-only telemetry and Redis for locks and live updates.",
    role: "Tech Lead · architecture owner · team of 10",
    art: "iot",
    archId: "iot",
    highlights: [
      "Two all-in-one Lambdas split into four SQS-backed services, each with its own dead-letter queue",
      "Insert-only telemetry writes and stored procedures replaced update-heavy, trigger-driven persistence",
      "Redis Pub/Sub replaced pg_notify triggers: fewer database locks and no 8 KB payload limit",
    ],
    outcomes: [
      { value: "60%+", label: "database performance" },
      { value: "40%", label: "faster Lambda execution" },
      { value: "30k+", label: "devices · 400+ sites" },
    ],
    stack: ["AWS IoT Core", "MQTT", "Lambda", "SQS", "PostgreSQL", "Redis", "Socket.IO", "GraphQL", "Cognito", "Terraform", "CloudWatch"],
    depthTitle: "Engineering depth",
    aiDepth: [
      { label: "Message routing", body: "Topic-based IoT rules send each message type to its own queue, dead-letter queue, IAM role and Lambda. High-volume telemetry uses Basic Ingest, which skips the message broker to cut cost and latency.", state: "built" },
      { label: "Retries that don't repeat", body: "SQS partial batch failure reporting retries only the messages that failed, and errors are split into retryable and bad-message: a bad message goes straight to the dead-letter queue instead of looping.", state: "built" },
      { label: "Concurrency", body: "FOR UPDATE SKIP LOCKED lets parallel workers claim jobs without doubling up; Redis locks keep device presence and asset updates consistent across Lambdas and servers; a timestamp check stops late telemetry overwriting newer state.", state: "built" },
      { label: "Database", body: "90+ tables for current state, full history and hourly and daily rollups. Stored procedures compute uptime, reports and alert eligibility in the database; separate read and write pools send SELECTs to a read replica automatically.", state: "built" },
      { label: "Real-time", body: "Socket.IO rooms per site, asset and controller carry tracker angles, battery, power, connectivity, alerts and commands. The portal merges high-frequency updates in Web Workers, so the UI never blocks.", state: "built" },
      { label: "Security & tenancy", body: "Cognito sign-in with custom email and SMS MFA challenges; roles across companies, projects, sites and assets; separate GraphQL endpoints for site users, admins and mobile commissioning; audit logs of logins and mutations, plus rate limiting.", state: "built" },
      { label: "Delivery", body: "Three AWS regions isolate development, staging and production. Each Lambda has a least-privilege IAM role, CI/CD assumes AWS roles through OIDC with no long-lived keys, and production deploys are manual and gated on versioned images.", state: "built" },
      { label: "Testing & logs", body: "Integration tests run against real Postgres and Redis in CI. Structured logs carry request IDs through every Lambda into CloudWatch, with Slack alerts for operations.", state: "built" },
    ],
    aiEvidence: {
      heading: "In numbers & flows",
      metrics: [
        { label: "Solar sites", value: "400+", note: "monitored and controlled live", state: "built" },
        { label: "Field devices", value: "30,000+", note: "trackers, row boxes, controllers", state: "built" },
        { label: "Messages", value: "3–4M / day", note: "about 35–46 a second on average, higher at peaks", state: "built" },
        { label: "Processing", value: "4 Lambdas", note: "each with its own queue and dead-letter queue", state: "built" },
        { label: "Database locks", value: "Fewer", note: "after NOTIFY triggers moved to Redis Pub/Sub", state: "built" },
        { label: "SQS backlog", value: "Shorter", note: "old messages stopped piling up in the queues", state: "built" },
        { label: "Schema", value: "90+ tables", note: "state, history, hourly and daily rollups", state: "built" },
        { label: "Releases", value: "50+", note: "versioned migrations, one set per release", state: "built" },
        { label: "Environments", value: "3 regions", note: "development, staging, production", state: "built" },
      ],
      artefacts: [
        {
          id: "command", tab: "Command to the field", title: "An operator sends a command, end to end", state: "built", kind: "sequence",
          caption: "Commands travel the same governed path as everything else: role-checked in the API, delivered over MQTT, and confirmed by the device itself.",
          lanes: ["Operator", "API", "IoT Core", "Controller", "Command λ", "PostgreSQL"],
          steps: [
            { from: 0, to: 1, label: "GraphQL mutation, role checked" },
            { from: 1, to: 2, label: "Publish over MQTT" },
            { from: 2, to: 3, label: "Command delivered" },
            { from: 3, to: 2, label: "Status reported back" },
            { from: 2, to: 4, label: "Routed to command queue" },
            { from: 4, to: 5, label: "Status stored", tone: "audit" },
            { from: 4, to: 1, label: "Redis Pub/Sub → Socket.IO" },
            { from: 1, to: 0, label: "Status changes live" },
          ],
        },
        {
          id: "stow", tab: "Weather stow", title: "Weather alerts protect trackers automatically", state: "built", kind: "sequence",
          caption: "A scheduled job checks the forecast for each site and sends trackers to their protective stow position without waiting for a person.",
          lanes: ["Weather λ", "Redis cache", "IoT Core", "Trackers", "Team"],
          steps: [
            { from: 0, to: 1, label: "Forecast for this site?" },
            { from: 1, to: 0, label: "Cached by project + location" },
            { from: 0, to: 2, label: "Stow command over MQTT", tone: "approval" },
            { from: 2, to: 3, label: "Trackers move to stow" },
            { from: 3, to: 2, label: "Status reported back" },
            { from: 0, to: 4, label: "Alert by email and SMS" },
          ],
        },
      ],
    },
    caseStudy: {
      context:
        "Terrasmart's platform monitors and controls utility-scale solar trackers. Field controllers stream telemetry over MQTT; operators watch it live in a web portal and a mobile commissioning app, send commands back to the field, and weather alerts trigger protective stow automatically. As the fleet grew past 30,000 devices across 400+ sites, the original processing path started to limit scale and reliability.",
      challenge: [
        "Two all-in-one Lambdas chained through SNS: an ingestion Lambda running 30+ services and an analytics Lambda with 21+ processors. A slowdown or failure in either spread to every message type.",
        "Storage, analytics and alerting shared one pipeline; database connections were opened per event, and logs were noisy.",
        "Update-heavy writes plus database triggers firing NOTIFY caused lock contention in PostgreSQL, and capped real-time payloads at 8 KB.",
        "Concurrent executions could process the same message twice, late telemetry could overwrite newer state, and the same asset and history IDs were looked up again and again.",
      ],
      decisions: [
        // CONFIRM: `options` list the status quo vs the chosen path; `cost` states the inherent trade-off. Add any other options you actually weighed.
        {
          title: "Split by message type",
          body: "Topic-based IoT rules route telemetry, commands, configuration sync and device state changes to four Lambdas, each with its own SQS queue, dead-letter queue and IAM role. Telemetry only persists; analytics and alerting moved off the hot path.",
          options: ["Keep two all-in-one Lambdas chained through SNS (status quo)", "Four SQS-backed Lambdas, one per message type (chosen)"],
          cost: "More services to deploy, version and monitor.",
        },
        {
          title: "Basic Ingest for telemetry",
          body: "The highest-volume stream skips the MQTT message broker and goes straight from the IoT rule to its queue, lowering cost and latency.",
          options: ["Publish telemetry through the broker like other topics (status quo)", "IoT Basic Ingest for telemetry (chosen)"],
          cost: "Nothing can subscribe to telemetry on the broker; everything downstream reads from the queue or the database.",
        },
        {
          title: "Insert-only writes",
          body: "The telemetry Lambda writes insert-only instead of updating rows, removing contention in the hottest tables.",
          options: ["Keep update-heavy persistence (status quo)", "Insert-only writes (chosen)"],
          cost: "More rows to store, and reading the latest state needs its own query pattern.",
        },
        {
          title: "Real-time via Redis Pub/Sub",
          body: "The NOTIFY triggers turned out to be the main cause of database locking. Real-time delivery moved to Redis Pub/Sub and the triggers were removed: fewer locks, no 8 KB payload limit, and WebSocket servers that scale horizontally.",
          options: ["Keep database-trigger notifications (status quo)", "Redis Pub/Sub (chosen)"],
          cost: "Pub/Sub messages are not persisted, so durable state has to stay in PostgreSQL.",
        },
        {
          title: "Distributed locks & caching",
          body: "Redis locks coordinate concurrent Lambdas; frequently read asset and history IDs are cached to cut repeated PostgreSQL lookups, and weather data is cached by project and location to cut third-party API calls.",
          options: ["Let concurrent executions run uncoordinated (status quo)", "Redis distributed locks + cache (chosen)"],
          cost: "Lock timeouts and cache invalidation need careful tuning.",
        },
        {
          title: "Fail one message, not the batch",
          body: "SQS partial batch failure reporting retries only what failed, and each handler separates retryable errors from bad messages, which go straight to the dead-letter queue.",
          options: ["Fail and retry the whole batch (status quo)", "Partial batch failures with a retryable / bad-message split (chosen)"],
          cost: "Every handler has to classify its errors correctly.",
        },
        {
          title: "Heavy work in the database",
          body: "Stored procedures compute site and controller uptime, reports and alert eligibility next to the data; SELECTs go to a read replica through a separate read pool.",
          options: ["Compute in application code (status quo)", "Stored procedures + read replica (chosen)"],
          cost: "Logic is split between TypeScript and SQL, so procedures ship as versioned migrations with each release.",
        },
        {
          title: "Device shadows for configuration",
          body: "The desired configuration lives in the AWS IoT device shadow and is synced back to each controller, so configuration survives a device being offline.",
          options: ["Push configuration and hope the device is online (status quo)", "Device shadow as the source of desired state (chosen)"],
          cost: "Two copies of configuration (shadow and database) to keep in step.",
        },
      ],
      constraints: [
        "Live solar sites had to stay online the whole time — no downtime for the migration.",
        "Every change was built on its own branch and proven in a separate test environment before it touched production, so existing data flow never broke.",
      ],
      rollout: [
        "Prioritised first: mapped the workloads and decided which could run and scale as independent Lambdas.",
        "Moved the insert-heavy telemetry ingestion first, then migrated the remaining services one by one in the test environment.",
        "Once each service was proven in test, released them to production together.",
      ],
      incident: {
        what: "After the split, some telemetry was processed twice when more than one Lambda execution picked up the same event.",
        handling: "Added an idempotency key on the event ID: once a message has been picked up or processed, every other execution skips it. Jobs are claimed with FOR UPDATE SKIP LOCKED, Redis locks guard device updates, and a timestamp check stops late telemetry overwriting newer state. In the same pass, real-time updates moved from PostgreSQL NOTIFY to Redis Pub/Sub.",
      },
      differently: ["Make a load replay of recorded peak telemetry a release gate in the test environment, so duplicate processing and lock contention surface before production instead of after."],
      monitoring: [
        "CloudWatch logs and metrics to investigate locking, query and Lambda bottlenecks.",
        "Structured logs with request IDs traced through every Lambda; Slack alerts and a cloud event log for operations.",
        "Database locks and the age of the oldest SQS message watched through the migration — both dropped after the split.",
        "Root-cause analysis driven by production data, followed by targeted reliability fixes.",
      ],
      contributions: [
        "Led the redesign with the team: four SQS-backed Lambdas with dead-letter queues, Basic Ingest for telemetry and partial batch failure handling.",
        "Moved real-time delivery from database triggers to Redis Pub/Sub, and telemetry to insert-only writes.",
        "Designed and configured the AWS IoT Core and MQTT communication architecture.",
        "Defined communication protocols and API contracts with embedded engineering teams.",
        "Led production monitoring and root-cause analysis with CloudWatch, logs and metrics.",
        "Partnered with product managers, engineering leadership and business stakeholders on the platform's evolution.",
      ],
      results: [
        "60%+ improvement in database performance, with far fewer database locks once the NOTIFY triggers were gone.",
        "40% faster Lambda execution and no duplicate processing.",
        "A shorter SQS backlog: old messages stopped piling up in the queues.",
        "Failures stay inside one message type: a bad message lands in its own dead-letter queue instead of stalling the pipeline.",
        "Each service scales and deploys on its own, for 3–4M messages a day.",
      ],
    },
  },
  {
    slug: "ai-meeting-intelligence",
    index: "02",
    company: "Futurenostics",
    period: "2024",
    title: "AI Meeting Intelligence & RAG",
    tagline: "LLM pipelines and retrieval in enterprise production",
    description:
      "End-to-end architecture for AI meeting-intelligence pipelines and RAG-based document processing on PostgreSQL and pgvector, built on Azure AI Foundry.",
    role: "Lead Software Engineer · architecture owner · team of 7",
    art: "rag",
    archId: "rag",
    highlights: [
      "Async workers and queues separate ingestion, chunking, embedding, retrieval and LLM stages",
      "Structured-output standards and integration contracts for downstream apps",
      "Rate limiting, validation, idempotency, authentication and authorisation",
    ],
    outcomes: [
      { value: "50–100", label: "meeting transcripts / week" },
      { value: "RAG", label: "on PostgreSQL + pgvector" },
      { value: "7", label: "engineers led" },
    ],
    stack: ["Azure AI Foundry", "NestJS", "PostgreSQL", "pgvector", "Message queues", "Azure Service Bus", "AWS Lambda"],
    aiDepth: [
      { label: "Quality", body: "Guided the engineers on how to evaluate result quality before outputs reached downstream applications.", state: "built" },
      { label: "Bad output", body: "Structured-output standards and integration contracts define exactly what downstream applications accept.", state: "built" },
      { label: "Resilience", body: "Rate limiting, request validation, idempotent processing, authentication and authorisation on every AI API.", state: "built" },
      { label: "Quality measurement", body: "Evals test output quality, so prompt and model changes are checked before results reach downstream applications.", state: "built" },
      { label: "Cost & latency", body: "The system prompt and repeated context are cached inside the AI tool-calling loop, so each lookup into our system doesn't resend the same tokens.", state: "built" },
    ],
    aiEvidence: {
      heading: "In numbers",
      metrics: [
        { label: "Meetings processed", value: "50–100 / week", note: "each transcript chunked for retrieval", state: "built" },
        { label: "Quality", value: "Evals", note: "test output before it ships", state: "built" },
        { label: "Cost control", value: "Prompt caching", note: "system prompt + context in the tool loop", state: "built" },
        { label: "Observability", value: "Step tracing", note: "transcript → every step of the AI loop", state: "built" },
        { label: "Workers", value: "Event-driven", note: "PostgreSQL NOTIFY wakes them, no polling", state: "built" },
        { label: "Output", value: "Contract-checked", note: "before any downstream app sees it", state: "built" },
      ],
    },
    caseStudy: {
      context:
        "Futurenostics needed AI-powered meeting intelligence and document understanding that enterprise applications could depend on — not a prototype that worked once.",
      challenge: [
        "Long transcripts and large documents had to be processed reliably without blocking APIs.",
        "Downstream applications needed predictable, structured LLM output.",
        "APIs had to withstand duplicate requests and excessive traffic.",
      ],
      decisions: [
        { title: "Stage-separated async pipeline", body: "Background workers and message queues isolate ingestion, chunking, embedding, retrieval and LLM processing so each stage can retry and scale." },
        { title: "RAG on PostgreSQL + pgvector", body: "Set the approach for chunking, embedding generation, vector storage, semantic retrieval and context construction." },
        { title: "Contracts for LLM output", body: "Structured-output standards and integration contracts made results safe for downstream processing." },
        { title: "Reliability controls", body: "Rate limiting, request validation, idempotent processing, authentication and authorisation on every API." },
      ],
      monitoring: [
        "End-to-end tracing from the meeting transcript through every step of the AI tool-calling loop, so a failure points to the exact step that broke.",
        "Alerts when a job stalls past its expected time or exhausts its retries, with LLM latency and token usage tracked per request.",
      ],
      incident: {
        what: "Workers originally depended on a cron job that ran every minute to check for new mail and work — wasted runs when idle, and up to a minute of delay when busy.",
        handling: "Replaced the polling with PostgreSQL LISTEN/NOTIFY: the database wakes the worker the moment new work arrives.",
      },
      differently: ["Build the eval set before the first release and gate every prompt or model change on it in CI, instead of adding evals afterwards."],
      contributions: [
        "Owned end-to-end technical architecture and delivery of the meeting-intelligence pipelines.",
        "Worked hands-on with Azure AI Foundry for model deployment, inference and LLM integration.",
        "Guided engineers on implementation and on evaluating result quality.",
        "Ran sprint planning, design reviews and PR reviews; mentored junior developers.",
      ],
      results: [
        "50–100 meeting transcripts a week processed reliably.",
        "A reusable RAG foundation for document processing on pgvector.",
        "Resilience against duplicate requests and traffic spikes.",
      ],
    },
  },
  {
    slug: "ai-platform",
    index: "03",
    company: "Futurenostics · client project",
    period: "Agent live · MCP & A2A designed",
    title: "Governed AI on a Multi‑Tenant SaaS",
    tagline: "AI that proposes, people who approve",
    description:
      "A production multi-tenant SaaS for project and portfolio management in regulated industries. A meeting bot drafts risks, actions, decisions and issues for people to approve, and an agent proposes changes under a database role locked to one project. Tenant isolation, audit and reliability are built in at every layer, and a shared AI platform with MCP and A2A is designed.",
    role: "Architect & lead backend engineer · AI, security and delivery",
    art: "aiplatform",
    archId: "aiplatform",
    archMore: ["capture"],
    status: [
      { label: "AI meeting assistant", state: "built" },
      { label: "In-app agent (read & propose tools)", state: "built" },
      { label: "Tenant isolation: app, database & CI", state: "built" },
      { label: "Tamper-evident audit log", state: "built" },
      { label: "Human approval of AI suggestions", state: "built" },
      { label: "Shared AI core: front gate, AccessPolicy & tool executor", state: "designed" },
      { label: "MCP integration", state: "designed" },
      { label: "A2A integration", state: "designed" },
    ],
    highlights: [
      "Tenant isolation in three layers: app code, forced row-level security, and deploy gates in CI",
      "A meeting assistant built never to lose or repeat work: webhook inbox, transactional outbox, idempotent bot booking",
      "Designed four doors, one gate and one tool executor, so Claude, ChatGPT and Copilot plug in over MCP without new code",
    ],
    outcomes: [
      { value: "3 layers", label: "tenant isolation" },
      { value: "Live", label: "AI agent, human approval" },
      { value: "Designed", label: "MCP & A2A, one gate" },
    ],
    stack: ["NestJS", "PostgreSQL", "Prisma", "Row-level security", "Azure", "Microsoft Graph", "Anthropic · Azure OpenAI", "OAuth 2.1", "MCP", "A2A"],
    aiDepth: [
      { label: "In-app agent", body: "Reads project data and proposes changes to existing register items as change sets a person applies or rejects. It runs under its own database role, locked to one project under forced row-level security.", state: "built" },
      { label: "Structured extraction", body: "The meeting model must answer through a forced tool-use JSON schema, so output is valid or rejected. Long meetings are chunked; post-processing removes duplicates, sweeps for gaps and attaches the evidence quote behind each item.", state: "built" },
      { label: "Prompt injection", body: "Transcripts are untrusted input: the extraction is hardened against instructions hidden in what people say.", state: "built" },
      { label: "Kill switches & breakers", body: "Per-org AI kill switches with a cooldown, per-org circuit breakers and caps on extraction attempts, with every call metered per org.", state: "built" },
      { label: "Human review", body: "The AI never changes data directly. It suggests new items or changes and a person approves them. Direct writes are planned later, for MCP only — and an org can force approval there too.", state: "built" },
      { label: "Four doors, one gate", body: "The web app, the meeting bot, MCP clients (Claude, ChatGPT, Copilot) and other agents over A2A each have a door, and every door turns the request into one shape: who, which org, which project, which client, which agent. Then one front gate asks: is AI on for this org, is spend under the monthly limit, has the global stop been pulled? The project is fixed for the whole request.", state: "designed" },
      { label: "Tool executor", body: "Every tool call passes four checks: may this agent or client use this tool; could the person do it by hand (one AccessPolicy shared with the screens); how is it written (proposal, draft or direct); and record it (audit row, AI label, usage).", state: "designed" },
      { label: "Write modes", body: "Proposal: saved as AI-pending for a person to approve. Draft: a redline changeset where nothing changes until a person applies it (charter, WBS, schedule). Direct: saved at once, labelled and audited, only where policy allows. Never allowed: changing an approved phase, opening an archived project, overwriting what a person wrote, or crossing into another project.", state: "designed" },
      { label: "Tool access", body: "AI tools get a token from our own OAuth 2.1 sign-in service, carrying the person, org, client, allowed actions and our server as audience. It accepts CIMD, DCR and hand-registered clients, so any standard MCP tool connects without new code, with the same rights as the person.", state: "designed" },
      { label: "Agents & skills", body: "An agent is a profile, not new plumbing: prompt, skills, tools, model, write mode, test set and version, on a shared runner, gate and audit. Hand-offs are decided by code, two levels deep at most. One SKILL.md per skill becomes our prompts, a Claude skill, a Copilot skill and MCP server instructions.", state: "designed" },
      { label: "Tenant isolation", body: "Three layers. The org is resolved from the database (never from token claims) and held in request context; a Prisma extension adds it to every query; and forced Postgres row-level security is set once per request inside its transaction. Raw SQL outside that transaction fails loudly.", state: "built" },
      { label: "What the agent can read", body: "Only 29 tables, listed by name — the migration refuses to run if any of them lacks forced row-level security. Sensitive fields (approver emails, tokens, one-time codes) are left out entirely.", state: "built" },
      { label: "Approval screen", body: "Shows what the AI suggests doing, its risk, the issue it addresses and the item it will change — a person decides before anything is written.", state: "built" },
      { label: "Prompt-proof scope", body: "The project is never something the AI chooses: the server sets it from the meeting, so no prompt can ask for another project's data.", state: "built" },
      { label: "Cost & latency", body: "One AI call by default: the server gathers the context first and sends it in one go, with size limits on each part (for example 8k characters of project detail). Long meetings are split into parts that run in parallel.", state: "built" },
      { label: "Bounded look-ups", body: "When the AI may look things up itself, it's capped at 8 look-ups, 100 rows a page, 40k characters and 5 minutes.", state: "built" },
      { label: "Usage tracking", body: "Every AI call is logged per org with its token counts — new, cached, output and reasoning — and cost is worked out from those logs. No quotas yet.", state: "built" },
    ],
    aiEvidence: {
      heading: "Evidence & design artefacts",
      metrics: [
        { label: "In production", value: "In-app agent", note: "read & propose tools, project-locked role", state: "built" },
        { label: "Tables the agent can read", value: "29", note: "each with forced row-level security", state: "built" },
        { label: "Direct AI writes", value: "0", note: "AI suggests, a person approves", state: "built" },
        { label: "Default AI calls", value: "1", note: "context gathered server-side first", state: "built" },
        { label: "Look-up caps", value: "8 · 40k · 5 min", note: "look-ups · characters · time", state: "built" },
        { label: "Deployments", value: "1", note: "for every customer, features per org", state: "built" },
        { label: "Ways in", value: "4 doors", note: "web · event · MCP · A2A, one front gate", state: "designed" },
        { label: "Checks per tool call", value: "4", note: "tool allowed · AccessPolicy · write mode · audit", state: "designed" },
        { label: "Tools for external AI", value: "9", note: "7 read · 2 write, under Copilot's ~10 guidance", state: "designed" },
      ],
      artefacts: [
        {
          id: "profile", tab: "Agent profile", title: "A new agent is a profile, not new plumbing", state: "designed", kind: "code", lang: "json",
          caption: "The Planning agent from the design. The runner, gate, tools and audit are shared, so adding an agent means writing a profile and its skills and picking existing tools.",
          code: "{\n  \"agent\": \"planning\",\n  \"prompt\": \"Short role + rules\",\n  \"skills\": [\"charter-best-practice\", \"wbs-best-practice\"],\n  \"tools\": [\n    \"project.get_context\",\n    \"wbs.get\",\n    \"wbs.propose_changeset\",\n    \"charter.propose_draft\"\n  ],\n  \"model\": \"via model gateway (Azure today)\",\n  \"write_mode\": \"draft\",\n  \"test_set\": \"sample projects with expected drafts\",\n  \"version\": \"1.0.0\"\n}",
        },
        {
          id: "flow", tab: "Request flow", title: "Meeting hands off to Planning, end to end", state: "designed", kind: "sequence",
          caption: "One request, eight stops. The front gate and the tool executor are the two places nothing gets past without a check.",
          lanes: ["Meeting", "Front gate", "Planning agent", "Tool executor", "Schedule", "Audit"],
          steps: [
            { from: 0, to: 1, label: "Decision: UAT moves 2 weeks" },
            { from: 1, to: 2, label: "AI on · spend OK · same project" },
            { from: 2, to: 3, label: "schedule.get_tasks" },
            { from: 3, to: 4, label: "✓ Read with owner's rights" },
            { from: 2, to: 3, label: "schedule.propose_change" },
            { from: 3, to: 4, label: "Draft saved, not applied", tone: "approval" },
            { from: 3, to: 5, label: "Links draft to the decision", tone: "audit" },
            { from: 3, to: 2, label: "Redline for the project lead" },
          ],
        },
        {
          id: "mcp", tab: "MCP boundary", title: "What Claude, ChatGPT and Copilot can reach", state: "designed", kind: "boundary",
          caption: "Nine thin tools over the same internal ones. External AI does its own thinking but only gets past the gate with the person's own rights.",
          outside: { title: "External AI · 9 tools", items: ["projects_list_mine", "project_get_summary", "registers_search", "registers_get", "meetings_get_notes", "schedule_get_tasks", "team_list_members", "registers_create", "registers_update"] },
          gate: { title: "The gate", items: ["Token: person · org · client · actions", "AI on · spend · one project", "1 · Tool allowed for this client?", "2 · Could the person do it?", "3 · Write mode", "4 · Audit + AI label"] },
          inside: { title: "Inside the platform", items: ["Domain services", "AccessPolicy", "Postgres + RLS org wall", "AI audit trail"] },
        },
        {
          id: "modes", tab: "Write modes", title: "How an AI write is saved", state: "designed", kind: "code", lang: "json",
          caption: "Chosen per tool and per agent. Today's meeting items already use proposal mode.",
          code: "{\n  \"proposal\": {\n    \"what\": \"Saved as AI-pending; a person approves, edits or rejects\",\n    \"used_for\": \"Meeting items (today's behaviour)\"\n  },\n  \"draft\": {\n    \"what\": \"A redline changeset; nothing changes until a person applies it\",\n    \"used_for\": [\"charter\", \"WBS\", \"schedule\"]\n  },\n  \"direct\": {\n    \"what\": \"Saved at once, labelled AI-assisted, audited\",\n    \"used_for\": \"Only where policy allows\"\n  },\n  \"never\": [\n    \"change an approved phase\",\n    \"open an archived project\",\n    \"overwrite what a person wrote\",\n    \"cross into another project\"\n  ]\n}",
        },
      ],
    },

    caseStudy: {
      context:
        "A production multi-tenant SaaS for project and portfolio management in regulated industries: stage-gate phases, charters, budgets, RAID registers, schedules and resources. Its AI meeting assistant joins Teams meetings, transcribes them and drafts risks, actions, decisions and issues for people to approve. The product then had to grow into agents and outside AI tools without weakening isolation or audit.",
      challenge: [
        "Different assistants needed their own instructions, tools and limits without separate codebases.",
        "An agent acting on a user's data must never exceed that user's permissions or cross a tenant boundary.",
        "Sensitive and write actions need a human decision, and every step needs an audit trail.",
        "Regulated customers need proof: who changed what, and that one tenant can never see another's data.",
        "Meeting invites, bot webhooks and AI work must never be lost or done twice, even across several app instances.",
        "External systems and other agents had to plug in through open standards (MCP, A2A) without bypassing security.",
      ],
      decisions: [
        { title: "Governance & human-in-the-loop", body: "The AI proposes and people decide: meeting items arrive as AI-pending, and the agent's edits to existing items arrive as change sets to apply or reject. Every AI call is metered, with kill switches and circuit breakers per org." },
        { title: "Tenant from the database, not the token", body: "The org is looked up from the database and held in request context, then enforced three times: by the app, by an ORM extension on every query, and by forced row-level security in Postgres.", options: ["Trust the org claim in the JWT", "Resolve the org from the database, defence in depth (chosen)"], cost: "An extra lookup per request, and three layers to keep in step." },
        { title: "One transaction per request for row-level security", body: "The org is set once, transaction-local, and an interceptor commits at the end so a failed commit still returns an error. Separate reader, writer and audit-writer connections; cleanup jobs use an explicit maintenance mode.", options: ["Set the session variable on every query", "One RLS transaction per request (chosen)"], cost: "Correctness over raw speed: a request holds its transaction until it finishes." },
        { title: "A tamper-evident audit log", body: "Each entry stores an HMAC-SHA256 hash that includes the previous entry's hash. Appends are serialised with an advisory lock, written by a role that can only insert and read, verified on a schedule and anchored to Blob storage.", cost: "Appends are serialised, so audit writes are batched." },
        { title: "Inbox and outbox around every external call", body: "Webhooks are stored before they're acknowledged and deduplicated on a delivery key; side effects go through an outbox claimed with FOR UPDATE SKIP LOCKED, and no database transaction is held across an HTTP call.", options: ["Call the bot vendor straight from the webhook handler", "Persist-before-acknowledge inbox + transactional outbox (chosen)"], cost: "More tables and workers, plus stale-claim reclaim and dead-letter handling." },
        { title: "A shared AI core (designed)", body: "One orchestration layer for model access, context assembly, tool calling and policy enforcement, reused by every agent instead of rebuilt per feature." },
        { title: "Tool registry", body: "Every capability an agent can call is registered with its schema, permissions and owner. Agents can only reach registered tools." },
        { title: "Our own OAuth 2.1 sign-in service", body: "People keep their normal login; a small sign-in service issues the token an AI tool uses: person, org, client, allowed actions and our server as audience. It supports CIMD, DCR and hand-registered clients, so the next standard tool needs no new code.", options: ["The corporate identity provider directly: AI tools can't register themselves, so Claude and ChatGPT couldn't connect", "Org API keys: no per-person rights", "Own OAuth 2.1 service (chosen)"], cost: "One more security service to run and keep current with the MCP authorization spec." },
        { title: "Inside the existing backend, not beside it", body: "The AI platform is a set of modules in the existing backend: one deploy, one permission system, one database wall. Shared parts move into an ai/ module and each domain keeps its own tools.", options: ["A separate AI service: sign-in and row-level security twice, more to run", "An agent framework (LangGraph, Mastra, Semantic Kernel): would duplicate our jobs, permissions and audit", "Modules inside the existing backend (chosen)"], cost: "The AI work shares a release cycle with the rest of the product." },
        { title: "One AccessPolicy for screens and AI", body: "Permission checks move out of the per-screen guards into one rule book that the screens and the tool executor both call, so no new way in can open a security hole.", options: ["Keep checks on the screens and re-check inside each AI tool", "One AccessPolicy used by both (chosen)"], cost: "A refactor before any new AI feature: it is step one of the build order." },
        { title: "MCP & A2A integration architecture", body: "Designed MCP to expose external tools and data through the same registry, and A2A for delegating to specialised agents — both behind the same OAuth and governance controls." },
      ],
      contributions: [
        "Built the meeting-capture pipeline: calendar-invite webhooks into a deduplicated inbox, a transactional outbox for idempotent bot booking, and governed LLM extraction into drafts for approval.",
        "Built tenant isolation in three layers, and the CI gates that block a deploy if any table is left unprotected.",
        "Built the tamper-evident audit log: hash chain, insert-only database role, scheduled verification and external anchoring.",
        "Built the delivery pipeline: build before migrate, an always-run row-level-security safety net, audit-role checks, and a Claude-based pull-request review step.",
        "Designed the shared AI core and the agent-profile model.",
        "Designed the tool registry and the OAuth-based security model for tool execution.",
        "Designed the MCP and A2A integration architecture: four doors, one front gate with a spend limit and global stop, and one tool executor.",
        "Planned the build order: AccessPolicy and tool executor first, then the gate and AI audit, live meeting notes, the MCP door with Claude and ChatGPT, the Planning agent, then Copilot and A2A.",
        "Defined AI governance: kill switches, circuit breakers, attempt caps and human approval of everything the AI proposes.",
        "Set the production reliability standards for AI requests and tool calls.",
      ],
      constraints: [
        "One deployment for every customer: each org turns AI features on or off in its own AI settings — no customer gets a separate deployment.",
        "One shared database, so isolation had to be enforced by the database itself, not by convention.",
      ],
      rollout: [
        "Started as read-only chat.",
        "Then suggestions: the AI proposes new items or changes and a person approves them — it still never writes directly.",
        "New behaviour ships behind switches that are off by default; rollout is controlled with environment switches.",
      ],
      monitoring: [
        "Every AI call is logged per org with new, cached, output and reasoning token counts, so cost can be calculated per customer.",
        "Application Insights on OpenTelemetry with W3C tracing, request IDs and custom scrubbing, so personal data never reaches telemetry.",
        "A scheduled job verifies the audit hash chain and anchors checkpoints outside the database.",
        "Health and readiness checks cover the database and the email provider; shutdown drains queues gracefully.",
      ],
      differently: [
        "Put access rules in the service layer from day one. Permission checks lived only in the web request layer, so any AI tool, job or MCP call that used a service directly skipped them — moving them down is now the first step before tools and MCP.",
        "Record token usage from the first AI call. It was added later, so the earliest AI usage has no cost history.",
      ],
      results: [
        "AI meeting assistant in production: drafts risks, actions, decisions and issues for people to approve.",
        "Agent live: reads and proposes changes under a database role locked to one project.",
        "Tenant isolation enforced by the database in production, and checked before every deploy.",
        "Every privileged action on a tamper-evident, hash-chained audit log.",
        "Risk-targeted testing: about 790 test files, including 140 Postgres integration specs that prove one org can't see another's rows.",
        "Future platform designed: Claude, ChatGPT and Copilot plug in over MCP and other agents over A2A, behind one gate and one tool executor.",
      ],
    },
  },
  {
    slug: "healthcare-platform",
    index: "04",
    company: "Devsinc",
    period: "2022 — 2024",
    title: "Healthcare Management Platform",
    tagline: "From ~10 seconds to 200 milliseconds",
    description:
      "Patient records, appointments and secure access to sensitive health data on multi-tenant enterprise APIs — made 98% faster and HIPAA-aligned.",
    role: "Senior Software Engineer",
    art: "health",
    archId: "tenant",
    highlights: [
      "Default-data creation moved into PostgreSQL stored procedures",
      "Redis caching, indexing and query optimisation to cut database load",
      "JWT, RBAC, API authorisation and audit logging for sensitive data",
    ],
    outcomes: [
      { value: "98%", label: "faster API responses" },
      { value: "200ms", label: "down from ~10s" },
      { value: "HIPAA", label: "aligned security" },
    ],
    stack: ["Node.js", "NestJS", "Express", "PostgreSQL", "Redis", "Next.js", "Stripe"],
    caseStudy: {
      context:
        "A healthcare management platform with patient records, appointment management and user administration, serving multiple tenants with strict data-protection needs.",
      challenge: [
        "Key API calls took around 10 seconds because of heavy default-data creation.",
        "Sensitive health data required strong authorisation, isolation and auditability.",
        "Third-party payments, storage and auth providers needed robust integration.",
      ],
      decisions: [
        {
          title: "Push work into the database",
          body: "Moved default-data creation into PostgreSQL stored procedures and optimised execution.",
          options: ["Keep default-data creation in application code (status quo)", "PostgreSQL stored procedures (chosen)"], // CONFIRM
          cost: "More logic lives in the database, so it needs the same review and versioning discipline as application code.", // CONFIRM
        },
        { title: "Cache and index", body: "Redis caching, efficient query design and indexing to reduce load and improve responsiveness." },
        { title: "Security in depth", body: "JWT authentication, RBAC, API authorisation, audit logging, input validation and parameterised queries — following HIPAA-aligned practices." },
        { title: "Multi-tenant APIs", body: "RESTful APIs with appropriate authorisation and data isolation per tenant." },
      ],
      constraints: ["Sensitive health data: every change had to keep audit logging, role-based access, tenant isolation and HIPAA-aligned controls intact."],
      rollout: ["Moved one default-data flow at a time into a stored procedure, ran it side by side with the old code path on staging and compared the output, then released it behind the same API."],
      monitoring: ["Per-endpoint response times tracked before and after each change, with query plans and timings to confirm where the time was going."],
      differently: ["Add performance budgets to CI, so an endpoint that regresses past its budget fails the build instead of reaching users."],
      contributions: [
        "Built backend services and full-stack features with React, Next.js, Vue.js, Node.js and NestJS.",
        "Integrated Stripe, cloud storage, authentication providers and external APIs.",
        "Built SSR applications with Next.js for faster first render and better SEO.",
      ],
      results: [
        "API responses improved from ~10s to 200ms — a 98% reduction.",
        "Lower database load and more responsive applications.",
        "HIPAA-aligned security across healthcare and enterprise apps.",
      ],
    },
  },
];

export type Role = {
  company: string;
  location: string;
  title: string;
  period: string;
  team?: string;
  summary: string;
  leadership: string[];
  architecture: string[];
  impact: string[];
  stack: string[];
  /** How wide the role's scope was: 1 features, 2 systems, 3 teams, 4 technical direction. */
  scope: 1 | 2 | 3 | 4;
  /** Headline numbers for the role, all from the resume. Plain numbers count up on screen. */
  metrics: { value: string; label: string }[];
  /** Case studies from this role (project slugs); the role card links to them. */
  caseStudies?: string[];
  /** A UI prototype that shows this kind of work, opened full screen when there's no case study. */
  prototype?: string;
};

export const experience: Role[] = [
  {
    company: "Terrasmart",
    location: "California, US",
    title: "Tech Lead (Senior Software Engineer)",
    period: "Dec 2024 — Present",
    team: "Team of 10",
    summary: "Leading a cross-functional team across frontend, backend, embedded systems, DevOps and QA on a renewable-energy IoT platform.",
    leadership: [
      "Drive technical planning, architecture decisions, implementation and production delivery for 10 engineers.",
      "Established standards for architecture reviews, coding practices, pull requests, documentation and workflows.",
      "Partner with product managers, engineering leadership and business stakeholders on platform evolution.",
    ],
    architecture: [
      "Designed AWS IoT Core and MQTT communication for 400+ solar sites and 30,000+ devices.",
      "Split two all-in-one Lambdas into four event-driven services on Amazon SQS, each with its own dead-letter queue.",
      "Defined protocols and API contracts with embedded teams to connect hardware to cloud services.",
    ],
    impact: [
      "60%+ database performance improvement via insert-only writes and Redis Pub/Sub.",
      "40% faster Lambda execution with Redis distributed locking and caching.",
      "Faster incident resolution through CloudWatch-led root-cause analysis.",
    ],
    stack: ["AWS IoT Core", "MQTT", "Lambda", "SQS", "PostgreSQL", "Redis", "CloudWatch"],
    scope: 4,
    caseStudies: ["solar-iot-platform"],
    metrics: [{ value: "30,000+", label: "IoT devices" }, { value: "60%+", label: "faster database" }, { value: "40%", label: "faster Lambda" }],
  },
  {
    company: "Futurenostics",
    location: "Islamabad",
    title: "Lead Software Engineer",
    period: "May 2024 — Dec 2024",
    team: "Team of 7",
    summary: "Led backend architecture and AI delivery for enterprise applications.",
    leadership: [
      "Ran sprint planning, technical design reviews and pull-request reviews for 7 engineers.",
      "Mentored junior developers on backend and AI integration work.",
    ],
    architecture: [
      "Defined modular controller, service and repository patterns on Node.js, Express and NestJS.",
      "Owned the architecture of AI meeting-intelligence pipelines and RAG on PostgreSQL + pgvector.",
      "Designed across AWS (Lambda, SQS, SNS) and Azure (Functions, Service Bus, App Services, Blob Storage).",
    ],
    impact: [
      "50–100 meeting transcripts a week processed reliably.",
      "Rate limiting, validation, idempotency and auth hardened APIs against duplicates and traffic spikes.",
      "Root-cause fixes across services, APIs, databases and cloud infrastructure.",
    ],
    stack: ["NestJS", "Express", "Azure AI Foundry", "pgvector", "PostgreSQL", "MongoDB", "MySQL"],
    scope: 3,
    caseStudies: ["ai-meeting-intelligence", "ai-platform"],
    metrics: [{ value: "7", label: "engineers led" }, { value: "50–100", label: "transcripts a week" }, { value: "2", label: "clouds: AWS and Azure" }],
  },
  {
    company: "Devsinc",
    location: "San Francisco, US",
    title: "Senior Software Engineer",
    period: "Jun 2022 — May 2024",
    summary: "Built enterprise healthcare and HR applications across the stack: patient records, appointments, user administration and secure access to health data.",
    leadership: [
      "Owned backend integrations and API contracts with Stripe, cloud storage, auth providers and external APIs.",
      "Set secure coding practices across teams: input validation, parameterised queries, SQL-injection and XSS protection.",
      "Built full-stack features end to end in React, Next.js and Vue.js on Node.js, Express and NestJS services.",
    ],
    architecture: [
      "Designed RESTful APIs for multi-tenant applications with authorisation and data isolation per tenant.",
      "JWT authentication, RBAC, API authorisation, audit logging and HIPAA-aligned handling of sensitive data.",
      "Server-side rendered Next.js applications for faster first load and better SEO.",
    ],
    impact: [
      "API response times from ~10s to 200ms (98% reduction) with PostgreSQL stored procedures.",
      "Lower database load through Redis caching, indexing and query optimisation.",
      "More reliable data access across PostgreSQL, MySQL and MongoDB with tuned queries and transactions.",
    ],
    stack: ["React", "Next.js", "Vue.js", "Node.js", "NestJS", "PostgreSQL", "MySQL", "MongoDB", "Redis"],
    scope: 2,
    caseStudies: ["healthcare-platform"],
    metrics: [{ value: "98%", label: "faster API responses" }, { value: "10s → 200ms", label: "response time" }, { value: "HIPAA", label: "aligned security" }],
  },
  {
    company: "Bitnine Global",
    location: "Vancouver, CA",
    title: "Software Engineer",
    period: "Feb 2020 — Jun 2022",
    summary: "Led frontend for a production Next.js platform, and built and deployed full-stack applications on React, Node.js and Express.",
    leadership: [
      "Led frontend development for the production Next.js platform: responsive, high-performance interfaces.",
      "Set shared UI patterns through reusable React component libraries used across multiple projects.",
      "Deployed the Next.js applications to production on Vercel.",
    ],
    architecture: [
      "Reusable React component libraries that cut duplicate code and sped up feature delivery.",
      "Express APIs with structured error handling, validation, logging and middleware.",
      "State management with Redux, React Query and Zustand.",
    ],
    impact: [
      "20% overall system performance improvement through efficient code and optimised APIs.",
      "More reliable services and easier production debugging through structured logging.",
      "Faster, more consistent delivery across projects from shared components.",
    ],
    stack: ["Next.js", "React", "Node.js", "Express", "Redux", "React Query", "Zustand", "Vercel"],
    scope: 1,
    prototype: "tessera",
    metrics: [{ value: "20%", label: "system performance gain" }, { value: "Next.js", label: "frontend lead, in production" }],
  },
];

export type ArchNode = { id: string; label: string; sub: string; x: number; y: number; kind?: "core" | "store" | "ai" | "edge"; status?: "built" | "designed"; detail: string };
export type ArchSystem = {
  id: string;
  tab: string;
  title: string;
  source: string;
  summary: string;
  nodes: ArchNode[];
  edges: [string, string][];
  /** Replayable request paths: a packet travels hop by hop while each hop is narrated. */
  flows?: ArchFlow[];
  /** Throughput / latency notes drawn on connections (either direction matches). */
  edgeNotes?: { a: string; b: string; text: string }[];
  /** "What if X fails?" — impact, mitigation and the components that feel it. */
  failures?: ArchFailure[];
  /** The architecture this one replaced, for a before/after view. */
  before?: { summary: string; afterSummary: string; nodes: ArchNode[]; edges: [string, string][]; labels?: [string, string]; banner?: string };
};

export type ArchFlow = { id: string; label: string; state?: "built" | "designed"; hops: { from: string; to: string; say: string }[] };
export type ArchFailure = { node: string; impact: string; mitigation: string; affects?: string[] };

// Coordinates are on a 1000 × 460 grid.
export const architectures: ArchSystem[] = [
  {
    id: "aiplatform",
    tab: "AI platform",
    title: "Four doors, one gate, one tool executor",
    source: "My architecture · today vs the designed platform",
    summary: "Every way in (the app, the meeting bot, MCP clients like Claude, ChatGPT and Copilot, and other agents over A2A) passes the same front gate. Nothing reaches project data without the tool executor's four checks.",
    nodes: [
      { id: "web", label: "Web app", sub: "today's login, unchanged", x: 70, y: 70, kind: "edge", status: "built", detail: "Built. People work in the app with their normal login. The web door keeps today's sign-in unchanged." },
      { id: "bot", label: "Meeting bot", sub: "live words · timers", x: 70, y: 180, kind: "edge", status: "built", detail: "Built. The bot captures meetings today. In the design, signed live-word events come in through an event door, so other sources (Teams, Fathom) need only one capture adapter." },
      { id: "ext", label: "External AI", sub: "Claude · ChatGPT · Copilot", x: 70, y: 290, kind: "edge", status: "designed", detail: "Designed. Any tool that speaks MCP and standard sign-in plugs in without new code. It does its own thinking and only calls our tools." },
      { id: "peers", label: "Other agents", sub: "A2A · e.g. Copilot Studio", x: 70, y: 400, kind: "edge", status: "designed", detail: "Designed. Other agents find ours through an agent card and call them with a token, like any other client." },
      { id: "doors", label: "Four doors", sub: "web · event · MCP · A2A", x: 225, y: 180, kind: "core", status: "designed", detail: "Designed. Every door turns the request into one shape: who, which org, which project, which client, which agent or tool." },
      { id: "signin", label: "Sign-in service", sub: "OAuth 2.1 · CIMD · DCR", x: 225, y: 390, kind: "core", status: "designed", detail: "Designed. A small OAuth 2.1 service, because the corporate identity provider can't let AI tools register themselves. People still log in normally; the token carries person, org, client, allowed actions and our server as its audience." },
      { id: "gate", label: "Front gate", sub: "AI on · spend · 1 project", x: 395, y: 180, kind: "core", status: "designed", detail: "Designed. Before any AI work: is AI on for this org, is spend under the monthly limit, has operations pulled the global stop? The project is fixed for the whole request." },
      { id: "router", label: "Router", sub: "code picks the agent", x: 535, y: 70, status: "designed", detail: "Designed. Code, not the model, picks the agent and any hand-off: at most two levels deep, no loops, same rights or fewer. A Postgres job runner handles live passes, hand-offs and retries." },
      { id: "agents", label: "Agents", sub: "profiles · Meeting · Planning", x: 700, y: 70, kind: "ai", status: "designed", detail: "Designed. An agent is a profile, not new plumbing: prompt, skills, tools, model, write mode, test set and version. A new one (Budget, Status) is about a week of work. The first agent, with read and propose tools under a project-locked database role, is already live." },
      { id: "skills", label: "Skills", sub: "loaded only when needed", x: 870, y: 70, status: "designed", detail: "Designed. One SKILL.md per skill feeds our agents' prompts, a Claude skill, a Copilot skill and the MCP server instructions. Skills hold no permissions and no customer data." },
      { id: "model", label: "Model gateway", sub: "Azure OpenAI · Claude", x: 870, y: 185, kind: "ai", status: "designed", detail: "Designed. Azure OpenAI today; Claude or a cheaper model plugs in as one adapter, checked against the agents' test sets." },
      { id: "exec", label: "Tool executor", sub: "4 checks on every call", x: 535, y: 290, kind: "core", status: "designed", detail: "Designed. 1) May this agent or client use this tool? 2) Could the person do it by hand? 3) How is it written: proposal, draft or direct? 4) Record it: audit row, AI label, usage. Tools are registered next to their domain service." },
      { id: "policy", label: "AccessPolicy", sub: "same rules as the screens", x: 700, y: 290, kind: "core", status: "designed", detail: "Designed. One rule book for screens and AI alike: member, role, module rights, phase not approved, project not archived. Before, the checks sat only on the screens, so an AI tool would have skipped them." },
      { id: "domain", label: "Domain services", sub: "registers · meetings · schedule", x: 870, y: 300, kind: "store", status: "built", detail: "Built. The existing business services. In the design each one keeps its own AI tools next to it." },
      { id: "db", label: "Postgres + RLS", sub: "org wall", x: 870, y: 410, kind: "store", status: "built", detail: "Built. Forced row-level security by organisation: the database itself hides every other org's rows." },
      { id: "audit", label: "AI audit", sub: "who · client · what changed", x: 535, y: 410, kind: "store", status: "designed", detail: "Designed. Every tool call records who, which client, which agent and what changed, and anything AI touched is labelled on screen, in email and in exports (EU AI Act). Usage feeds the spend limit." },
    ],
    edges: [["web", "doors"], ["bot", "doors"], ["ext", "doors"], ["peers", "doors"], ["ext", "signin"], ["signin", "doors"], ["doors", "gate"], ["gate", "router"], ["router", "agents"], ["agents", "skills"], ["agents", "model"], ["agents", "exec"], ["gate", "exec"], ["exec", "policy"], ["policy", "domain"], ["domain", "db"], ["exec", "audit"]],
    flows: [
      {
        id: "handoff", label: "Meeting hands off to Planning", state: "designed",
        hops: [
          { from: "bot", to: "doors", say: "The meeting's final pass finds a decision: \"UAT moves 2 weeks\". A code rule creates a hand-off job, running with the meeting owner's rights or fewer." },
          { from: "doors", to: "gate", say: "Front gate: AI is on for the org, spend is under the limit, and the request stays on the same project." },
          { from: "gate", to: "router", say: "The router (code, not the model) picks the next agent." },
          { from: "router", to: "agents", say: "It starts the Planning agent with its schedule skill." },
          { from: "agents", to: "model", say: "The agent thinks through the Azure model, via the gateway." },
          { from: "agents", to: "exec", say: "Tool executor: schedule.get_tasks ✓, then schedule.propose_change in draft mode ✓. Hand-off depth is 2 at most." },
          { from: "exec", to: "policy", say: "AccessPolicy confirms the owner could make this change by hand." },
          { from: "policy", to: "domain", say: "A draft is saved. The live schedule is not touched." },
          { from: "exec", to: "audit", say: "An audit row links the draft to the meeting decision. The project lead sees a before-and-after redline and applies or rejects it." },
        ],
      },
      {
        id: "external", label: "ChatGPT logs a risk", state: "designed",
        hops: [
          { from: "ext", to: "signin", say: "The person connects ChatGPT once and signs in with their normal login. The sign-in service issues a token: person, org, client, allowed actions." },
          { from: "signin", to: "doors", say: "The MCP door checks the token was issued for our server." },
          { from: "doors", to: "gate", say: "Front gate: AI on, spend OK, one project fixed for the request." },
          { from: "gate", to: "exec", say: "External AI does its own thinking, so it skips the router and goes straight to the tool executor with registers_create." },
          { from: "exec", to: "policy", say: "Check 1: this client may write. Check 2: the person could add this risk by hand." },
          { from: "policy", to: "domain", say: "Check 3: the write mode decides how it's saved: directly, labelled AI and audited, or as AI-pending for a person to approve." },
          { from: "domain", to: "db", say: "The row lands behind the org wall: row-level security still applies." },
          { from: "exec", to: "audit", say: "Check 4: an audit row records who, which client and what changed, and the risk carries an AI label." },
        ],
      },
    ],
    edgeNotes: [
      { a: "gate", b: "exec", text: "external AI" },
      { a: "agents", b: "exec", text: "hand-off depth ≤ 2" },
    ],
    failures: [
      { node: "gate", impact: "An org reaches its monthly AI spend limit, or operations pull the global stop.", mitigation: "The front gate refuses new AI work before any model is called, and the same switch stops a meeting that is already running.", affects: ["router", "exec"] },
      { node: "signin", impact: "An AI tool's token has expired or been revoked.", mitigation: "Calls with an expired or revoked token are rejected at the MCP or A2A door with a standard 401, so the AI tool sends the person through sign-in again. The web app and the meeting bot don't use these tokens, so they carry on.", affects: ["ext", "peers"] },
      { node: "model", impact: "The model provider is slow or down.", mitigation: "Jobs retry with backoff from the Postgres job runner, so no work is lost, and per-org circuit breakers stop hammering a failing provider. Because the gateway is one adapter per provider, a second model can be switched in once it passes the agents' test sets.", affects: ["agents"] },
    ],
    before: {
      labels: ["Before", "Designed"],
      banner: "BEFORE · where the AI started: one feature inside meeting capture",
      summary: "AI started as one feature inside meeting capture. Project context was pasted into the prompt and the model couldn't call tools. Permission checks sat on the screens only, and external AI tools had no way in. The agent with read and propose tools has shipped since.",
      afterSummary: "Designed: four doors, one front gate and one tool executor. Every way in takes the same route, the screens and the AI share one AccessPolicy, and every AI action is audited and labelled.",
      nodes: [
        { id: "web", label: "Web app", sub: "Notes tab · approve / reject", x: 70, y: 90, kind: "edge", detail: "People read the AI's items in the Notes tab and approve or reject them." },
        { id: "bot", label: "Meeting bot", sub: "calendar invites · webhooks", x: 70, y: 250, kind: "edge", detail: "Calendar invites book the bot; signed webhooks save the transcript." },
        { id: "sys", label: "Other systems", sub: "integration API", x: 70, y: 400, kind: "edge", detail: "Org API keys give other systems read-only data, with no AI behind it." },
        { id: "guards", label: "HTTP guards", sub: "per screen · per project", x: 270, y: 90, kind: "core", detail: "Permission checks live here. The services behind them trust whoever calls, which is why the design moves the rules into one AccessPolicy." },
        { id: "pipe", label: "Meeting pipeline", sub: "after the meeting ends", x: 290, y: 250, kind: "ai", detail: "The only AI feature: project context pasted into the prompt, the model fills a fixed meeting-notes form, items are saved as AI-pending." },
        { id: "keys", label: "API-key guard", sub: "whole org · read only", x: 270, y: 400, kind: "core", detail: "Keys are per organisation, not per person, so they can't carry a person's rights." },
        { id: "model", label: "Azure OpenAI", sub: "Anthropic also wired", x: 590, y: 250, kind: "ai", detail: "The model behind the meeting pipeline." },
        { id: "services", label: "Domain services", sub: "trust the caller", x: 590, y: 400, kind: "store", detail: "Registers, meetings, schedule, charter… AI items arrive as AI-pending rows until a person approves them." },
        { id: "db", label: "Postgres + RLS", sub: "org wall", x: 870, y: 400, kind: "store", detail: "Row-level security by organisation." },
        { id: "usage", label: "Usage recorded", sub: "no spend limit · no AI audit", x: 870, y: 250, kind: "store", detail: "Tokens per call are recorded. There is no spending cap and no separate record of AI actions." },
        { id: "noext", label: "External AI", sub: "no way in", x: 870, y: 90, kind: "edge", detail: "Claude, ChatGPT and Copilot can't connect today." },
      ],
      edges: [["web", "guards"], ["guards", "services"], ["bot", "pipe"], ["pipe", "model"], ["pipe", "services"], ["model", "usage"], ["sys", "keys"], ["keys", "services"], ["services", "db"]],
    },
  },
  {
    id: "capture",
    tab: "Meeting capture",
    title: "From calendar invite to approved items",
    source: "My build · in production",
    summary: "Nothing is lost or done twice: deliveries are stored before they're acknowledged, side effects go through an outbox, and every worker is safe on several app instances.",
    nodes: [
      { id: "invite", label: "Calendar invite", sub: "per-project address", x: 75, y: 90, kind: "edge", status: "built", detail: "Built. An organiser invites a per-project plus-address on a shared mailbox — no app to install, no new habit to learn." },
      { id: "graph", label: "Microsoft Graph", sub: "webhook · clientState", x: 240, y: 90, kind: "edge", status: "built", detail: "Built. A Graph subscription fires a webhook. Its clientState is checked with a timing-safe compare before anything else happens." },
      { id: "inbox", label: "Webhook inbox", sub: "persist before ack", x: 410, y: 90, kind: "store", status: "built", detail: "Built. Each delivery is stored, deduplicated on a delivery key, before the webhook is acknowledged — so a crash never loses one and a retry never repeats one." },
      { id: "parse", label: "Invite parser", sub: "recurrence · time zones", x: 580, y: 90, kind: "core", status: "built", detail: "Built. Parses the invite and its recurrence rule, mapping Windows time zones to IANA ones so recurring meetings land at the right time." },
      { id: "outbox", label: "Outbox", sub: "same transaction", x: 750, y: 90, kind: "store", status: "built", detail: "Built. The booking request is written as an outbox row in the same transaction as the meeting, so the two can never disagree." },
      { id: "relay", label: "Outbox relay", sub: "SKIP LOCKED · retries", x: 905, y: 190, kind: "core", status: "built", detail: "Built. Claims rows with FOR UPDATE SKIP LOCKED, so several app instances share the queue safely. Stale claims are reclaimed, attempts are capped and dead letters can be revived. No transaction is held across the HTTP call." },
      { id: "bot", label: "Meeting bot", sub: "idempotent booking", x: 905, y: 330, kind: "edge", status: "built", detail: "Built. The bot is booked with an idempotency key, so a retried booking never sends two bots. A provider abstraction keeps the vendor swappable." },
      { id: "hooks", label: "Signed webhooks", sub: "transcript · participants", x: 740, y: 330, kind: "core", status: "built", detail: "Built. The bot's signed webhooks are verified; the transcript goes to Blob storage and participants are matched to people in the project." },
      { id: "blob", label: "Blob storage", sub: "transcripts", x: 740, y: 425, kind: "store", status: "built", detail: "Built. Transcripts are stored outside the database." },
      { id: "llm", label: "LLM extraction", sub: "forced JSON schema · chunks", x: 560, y: 330, kind: "ai", status: "built", detail: "Built. The model must answer through a forced tool-use JSON schema. Long meetings are chunked, and the prompt is hardened against injection in the transcript. Anthropic or Azure OpenAI behind one provider interface." },
      { id: "gov", label: "AI governance", sub: "kill switch · breaker · caps", x: 560, y: 425, kind: "core", status: "built", detail: "Built. Per-org kill switches with a cooldown, per-org circuit breakers and caps on extraction attempts. Every call is metered per org." },
      { id: "post", label: "Post-processing", sub: "dedupe · gaps · evidence", x: 385, y: 330, kind: "core", status: "built", detail: "Built. Removes duplicates, sweeps for items the first pass missed, and attaches the evidence quote behind each item." },
      { id: "board", label: "Meeting board", sub: "people approve", x: 215, y: 330, kind: "core", status: "built", detail: "Built. Drafts arrive as AI-pending risks, actions, decisions and issues. A person approves, edits or rejects each one." },
      { id: "db", label: "Postgres + RLS", sub: "org wall · audit", x: 70, y: 425, kind: "store", status: "built", detail: "Built. Approved items land behind forced row-level security, and privileged actions go on the hash-chained audit log." },
    ],
    edges: [["invite", "graph"], ["graph", "inbox"], ["inbox", "parse"], ["parse", "outbox"], ["outbox", "relay"], ["relay", "bot"], ["bot", "hooks"], ["hooks", "blob"], ["hooks", "llm"], ["gov", "llm"], ["llm", "post"], ["post", "board"], ["board", "db"]],
    flows: [
      {
        id: "invite", label: "A meeting, end to end", state: "built",
        hops: [
          { from: "invite", to: "graph", say: "An organiser adds the project's address to a Teams invite." },
          { from: "graph", to: "inbox", say: "Graph's webhook is checked, then stored and deduplicated before it's acknowledged." },
          { from: "inbox", to: "parse", say: "The invite and its recurrence are parsed, time zones included." },
          { from: "parse", to: "outbox", say: "A booking request is written to the outbox in the same transaction." },
          { from: "outbox", to: "relay", say: "Any app instance can claim it, thanks to SKIP LOCKED." },
          { from: "relay", to: "bot", say: "The bot is booked with an idempotency key, outside any database transaction." },
          { from: "bot", to: "hooks", say: "After the meeting, signed webhooks deliver the transcript and participants." },
          { from: "hooks", to: "llm", say: "The transcript is chunked and the model answers through a forced JSON schema." },
          { from: "llm", to: "post", say: "Duplicates are removed, gaps swept, and each item gets its evidence quote." },
          { from: "post", to: "board", say: "Drafts land on the meeting board for a person to approve, edit or reject." },
          { from: "board", to: "db", say: "Approved items are saved behind row-level security, and the action is audited." },
        ],
      },
    ],
    edgeNotes: [
      { a: "outbox", b: "relay", text: "SKIP LOCKED" },
      { a: "relay", b: "bot", text: "idempotency key" },
    ],
    failures: [
      { node: "graph", impact: "Graph delivers the same notification twice, or the app restarts mid-delivery.", mitigation: "The inbox stores each delivery before acknowledging it and dedupes on its delivery key, so nothing is lost and nothing runs twice.", affects: ["inbox"] },
      { node: "relay", impact: "An app instance dies while booking a bot.", mitigation: "Its claim goes stale and another instance reclaims it. The idempotency key means the retry can't book a second bot; attempts are capped and dead letters can be revived.", affects: ["outbox", "bot"] },
      { node: "llm", impact: "The model provider keeps failing for one org.", mitigation: "That org's circuit breaker opens and extraction attempts are capped; an admin can also switch the org's AI off. Other orgs carry on.", affects: ["post", "board"] },
    ],
  },
  {
    id: "iot",
    tab: "Event-driven IoT",
    title: "High-volume IoT telemetry pipeline",
    source: "Built at Terrasmart · in production",
    summary: "3–4M MQTT messages a day from 30,000+ devices. Topic-based rules feed four SQS-backed Lambdas, telemetry is insert-only, and Redis carries locks and live updates.",
    nodes: [
      { id: "dev", label: "Field controllers", sub: "30k+ · 3–4M msg/day", x: 70, y: 230, kind: "edge", status: "built", detail: "Controllers at 400+ sites publish protobuf messages over MQTT. Each authenticates with an X.509 certificate, and that certificate is the device's identity." },
      { id: "rules", label: "IoT Core rules", sub: "topic-based routing", x: 245, y: 230, kind: "core", status: "built", detail: "One rule per message type sends it to its own queue. Telemetry uses Basic Ingest, skipping the message broker to cut cost and latency." },
      { id: "tel", label: "Telemetry λ", sub: "Basic Ingest · SQS + DLQ", x: 425, y: 65, kind: "core", status: "built", detail: "Persistence only: insert-only writes, a timestamp check against late data, and an idempotency key so nothing is processed twice. No analytics or alerting on the hot path." },
      { id: "cmd", label: "Command λ", sub: "status · SQS + DLQ", x: 425, y: 175, kind: "core", status: "built", detail: "Records the status devices report back for every command, whether an operator sent it or a weather alert did." },
      { id: "cfg", label: "Config & shadow λ", sub: "sync · SQS + DLQ", x: 425, y: 395, kind: "core", status: "built", detail: "Keeps the desired configuration in the device shadow in step with what controllers report." },
      { id: "st", label: "State-change λ", sub: "presence · SQS + DLQ", x: 425, y: 285, kind: "core", status: "built", detail: "Handles connect and disconnect events under a Redis lock per device, so out-of-order or duplicate events can't corrupt presence history." },
      { id: "pg", label: "PostgreSQL", sub: "insert-only · stored procs", x: 660, y: 175, kind: "store", status: "built", detail: "90+ tables: current state, full history, hourly and daily rollups. Stored procedures compute uptime, reports and alert eligibility; a read replica serves SELECTs. The NOTIFY triggers are gone." },
      { id: "shadow", label: "Device shadow", sub: "desired config", x: 660, y: 395, kind: "store", status: "built", detail: "AWS IoT shadows hold the desired configuration and sync it back to each controller, even after it has been offline." },
      { id: "redis", label: "Redis", sub: "locks · cache · Pub/Sub", x: 845, y: 75, kind: "store", status: "built", detail: "Distributed locks across Lambdas, caches for asset IDs and weather data, and Pub/Sub for live updates — no 8 KB limit, and no load on the database." },
      { id: "api", label: "Node.js API", sub: "GraphQL · Socket.IO rooms", x: 845, y: 230, kind: "core", status: "built", detail: "Separate GraphQL endpoints for site users, admins and mobile commissioning, behind Cognito with MFA. Live updates go out to Socket.IO rooms per site, asset and controller." },
      { id: "portal", label: "Live portal", sub: "Web Workers merge", x: 845, y: 385, kind: "edge", status: "built", detail: "Operators see tracker angles, battery, power, connectivity, alerts and commands change live. Web Workers merge the high-frequency updates so the UI never blocks." },
      { id: "sched", label: "Scheduled λ", sub: "weather · reports · alerts", x: 245, y: 405, kind: "core", status: "built", detail: "Weather forecasts and alerts (cached by project and location), scheduled reports and notifications by email and SMS. Weather alerts can send trackers to stow automatically." },
    ],
    edges: [["dev", "rules"], ["rules", "tel"], ["rules", "cmd"], ["rules", "cfg"], ["rules", "st"], ["tel", "pg"], ["cmd", "pg"], ["st", "pg"], ["cfg", "shadow"], ["tel", "redis"], ["redis", "api"], ["api", "portal"], ["api", "rules"], ["sched", "rules"]],
    flows: [
      {
        id: "telemetry", label: "One telemetry message", state: "built",
        hops: [
          { from: "dev", to: "rules", say: "A controller publishes a reading over MQTT, signed in with its own X.509 certificate." },
          { from: "rules", to: "tel", say: "Basic Ingest routes it straight to the telemetry queue, skipping the broker." },
          { from: "tel", to: "redis", say: "An idempotency key and a Redis lock make sure a redelivered message is never processed twice." },
          { from: "tel", to: "pg", say: "The reading is inserted, never updated. A timestamp check stops late data overwriting newer state." },
          { from: "tel", to: "redis", say: "The change is published on Redis Pub/Sub, with no database trigger involved." },
          { from: "redis", to: "api", say: "The API pushes it to the Socket.IO room for that site and asset." },
          { from: "api", to: "portal", say: "Web Workers merge it into the live dashboard without blocking the UI." },
        ],
      },
      {
        id: "command", label: "A command to the field", state: "built",
        hops: [
          { from: "portal", to: "api", say: "An operator sends a command. The GraphQL mutation is checked against their role for that site." },
          { from: "api", to: "rules", say: "The API publishes the command over MQTT." },
          { from: "rules", to: "dev", say: "The controller receives it and acts." },
          { from: "dev", to: "rules", say: "The controller reports the command's status back." },
          { from: "rules", to: "cmd", say: "Status messages have their own queue and Lambda." },
          { from: "cmd", to: "pg", say: "The status is stored, and the operator sees it change live." },
        ],
      },
      {
        id: "stow", label: "Weather stow", state: "built",
        hops: [
          { from: "sched", to: "rules", say: "A scheduled job checks the site's forecast (cached by project and location) and sends a stow command." },
          { from: "rules", to: "dev", say: "Trackers move to their protective stow position — no person has to be watching." },
          { from: "dev", to: "rules", say: "Each controller reports the command's status back." },
          { from: "rules", to: "cmd", say: "The command Lambda records it." },
          { from: "cmd", to: "pg", say: "Operators see the stow on the live portal, and the team gets an alert by email and SMS." },
        ],
      },
    ],
    edgeNotes: [
      { a: "rules", b: "tel", text: "Basic Ingest" },
      { a: "tel", b: "pg", text: "insert-only" },
    ],
    failures: [
      { node: "tel", impact: "A malformed message keeps failing.", mitigation: "Partial batch failure reporting retries only that message, and a bad-message error sends it straight to the telemetry dead-letter queue. The rest of the batch, and the other three Lambdas, carry on.", affects: ["rules"] },
      { node: "st", impact: "Presence events arrive twice or out of order.", mitigation: "A Redis lock per device serialises the updates, and timestamp checks mean an older event never overwrites a newer state.", affects: ["pg"] },
      { node: "redis", impact: "Locks, cache and live updates are unavailable.", mitigation: "Fail closed: PostgreSQL holds the truth and Redis only coordinates. Without a lock, a Lambda reports the message as failed instead of processing it, SQS redelivers it, and the idempotency key keeps the retry from doubling up. Caches fall back to PostgreSQL and the weather API. Live dashboards lag until Redis is back, but no telemetry is lost.", affects: ["tel", "st", "api"] },
      { node: "pg", impact: "Writes can't land in the database.", mitigation: "The Lambdas report those messages as failed instead of acknowledging them, so SQS retries them; any that keep failing land in that queue's dead-letter queue to be replayed.", affects: ["tel", "cmd", "st"] },
    ],
    before: {
      summary: "Before: two all-in-one Lambdas chained through SNS. The ingestion Lambda ran 30+ services and the analytics Lambda 21+ processors, so a slowdown in either spread to every message type. Update-heavy writes and NOTIFY triggers locked the database and capped live updates at 8 KB.",
      afterSummary: "After: topic-based rules feed four SQS-backed Lambdas, each with its own dead-letter queue. Telemetry is insert-only and Redis Pub/Sub replaced the triggers: 60%+ better database performance, 40% faster Lambdas, fewer locks and a shorter SQS backlog.",
      nodes: [
        { id: "dev", label: "Field controllers", sub: "devices · MQTT", x: 75, y: 230, kind: "edge", detail: "The same controllers and sites." },
        { id: "iot", label: "AWS IoT Core", sub: "one rule for everything", x: 225, y: 230, detail: "A single rule wrapped every message type and sent it to one queue." },
        { id: "sqs", label: "SQS", sub: "one queue", x: 375, y: 230, kind: "store", detail: "Every message type shared one queue." },
        { id: "ing", label: "Ingestion λ", sub: "30+ services in one", x: 540, y: 230, kind: "core", detail: "GPS, battery, motor, panel, radio, rack angle, weather, config, firmware, command status and more, all in one function, opening database connections per event." },
        { id: "pg", label: "PostgreSQL", sub: "updates + NOTIFY triggers", x: 720, y: 110, kind: "store", detail: "Update-heavy writes, and triggers firing NOTIFY on every change — the main source of database locking." },
        { id: "ws", label: "API + Socket.IO", sub: "LISTEN · 8 KB limit", x: 905, y: 110, kind: "core", detail: "Live updates depended on the database's NOTIFY, capped at 8 KB per payload." },
        { id: "sns", label: "SNS fan-out", sub: "every processed event", x: 720, y: 350, kind: "core", detail: "Chained the two Lambdas: anything slow downstream backed up everything." },
        { id: "ci", label: "Analytics λ", sub: "21+ processors in one", x: 905, y: 350, kind: "core", detail: "Alerts, weather stow, snow shedding, QC reports, anomaly detection and history indexing, all in one function." },
      ],
      edges: [["dev", "iot"], ["iot", "sqs"], ["sqs", "ing"], ["ing", "pg"], ["pg", "ws"], ["ing", "sns"], ["sns", "ci"]],
    },
  },
  {
    id: "rag",
    tab: "RAG & meeting AI",
    title: "AI meeting intelligence & RAG pipeline",
    source: "Built at Futurenostics",
    summary: "Stage-separated async processing turns transcripts and documents into retrieval-ready context and structured LLM output for downstream apps.",
    nodes: [
      { id: "src", label: "Transcripts & docs", sub: "50–100 meetings / week", x: 80, y: 230, kind: "edge", detail: "Meeting transcripts and large documents enter through authenticated, rate-limited, validated APIs." },
      { id: "q", label: "Message queues", sub: "background workers", x: 240, y: 230, detail: "Workers and queues separate each stage so long jobs never block APIs and failures retry safely (idempotent processing)." },
      { id: "chunk", label: "Chunking", sub: "document strategy", x: 400, y: 120, detail: "Chunking approach defined for transcripts and large documents to preserve meaning for retrieval." },
      { id: "emb", label: "Embeddings", sub: "generation", x: 400, y: 340, detail: "Embedding generation runs as its own stage, so it can scale independently of ingestion." },
      { id: "vec", label: "pgvector", sub: "PostgreSQL", x: 580, y: 230, kind: "store", detail: "Vector storage in PostgreSQL with pgvector — semantic retrieval without a separate database to operate." },
      { id: "ret", label: "Retrieval", sub: "context construction", x: 740, y: 120, detail: "Semantic retrieval and context construction feed the model only what it needs." },
      { id: "llm", label: "LLM", sub: "Azure AI Foundry", x: 740, y: 340, kind: "ai", detail: "Model deployment and inference on Azure AI Foundry with prompt engineering and workflow design." },
      { id: "out", label: "Structured output", sub: "integration contracts", x: 910, y: 230, kind: "core", detail: "Structured-output standards and integration contracts make results reliable for downstream applications." },
    ],
    edges: [["src", "q"], ["q", "chunk"], ["chunk", "emb"], ["emb", "vec"], ["vec", "ret"], ["ret", "llm"], ["q", "llm"], ["llm", "out"], ["ret", "out"]],
    flows: [
      {
        id: "transcript", label: "From transcript to structured answer", state: "built",
        hops: [
          { from: "src", to: "q", say: "A meeting transcript arrives and is queued — the API returns immediately instead of blocking." },
          { from: "q", to: "chunk", say: "A background worker splits it into chunks using the document strategy." },
          { from: "chunk", to: "emb", say: "Each chunk gets an embedding." },
          { from: "emb", to: "vec", say: "Embeddings are stored in PostgreSQL with pgvector." },
          { from: "vec", to: "ret", say: "When a question comes in, semantically relevant chunks are retrieved and assembled into context." },
          { from: "ret", to: "llm", say: "The LLM gets only that context." },
          { from: "llm", to: "out", say: "Its output is validated against an integration contract before any downstream app sees it." },
        ],
      },
    ],
    edgeNotes: [
      { a: "src", b: "q", text: "50–100 meetings / week" },
      { a: "ret", b: "llm", text: "prompt-cached" },
    ],
    failures: [
      { node: "llm", impact: "The LLM provider is slow or unavailable.", mitigation: "Stages are decoupled by queues, so ingestion, chunking and embedding keep going. LLM jobs retry with exponential backoff and jitter up to a cap, then move to a dead-letter queue for replay; step tracing shows exactly where each job is waiting, and nothing upstream is lost.", affects: ["ret", "out"] },
      { node: "out", impact: "The model returns output that doesn't match the contract.", mitigation: "The integration contract rejects it before it reaches a downstream app, so bad output never propagates.", affects: ["llm"] },
    ],
  },
  {
    id: "tenant",
    tab: "Multi-tenant SaaS",
    title: "Secure multi-tenant API platform",
    source: "Built at Devsinc",
    summary: "Healthcare-grade request path: authenticate, authorise per role and tenant, serve hot reads from cache, push heavy work into the database.",
    nodes: [
      { id: "cl", label: "Next.js clients", sub: "SSR · per tenant", x: 80, y: 230, kind: "edge", detail: "Server-rendered Next.js apps for faster first paint and SEO." },
      { id: "auth", label: "JWT auth", sub: "authentication", x: 250, y: 230, detail: "JWT-based authentication on every request." },
      { id: "rbac", label: "RBAC & tenancy", sub: "authorisation · isolation", x: 430, y: 230, kind: "core", detail: "Role-based access control and per-tenant data isolation enforced at the API layer." },
      { id: "api", label: "NestJS services", sub: "REST APIs", x: 610, y: 230, kind: "core", detail: "RESTful services with input validation, parameterised queries and ORM-based access to prevent SQL injection and XSS." },
      { id: "cache", label: "Redis", sub: "caching", x: 800, y: 110, kind: "store", detail: "Caching hot reads reduces database load and improves responsiveness." },
      { id: "db", label: "PostgreSQL", sub: "stored procedures", x: 800, y: 350, kind: "store", detail: "Default-data creation moved into stored procedures: ~10s → 200ms (98% faster)." },
      { id: "audit", label: "Audit log", sub: "HIPAA-aligned", x: 610, y: 400, kind: "edge", detail: "Audit logging of access to sensitive health data, following HIPAA-aligned practices." },
      { id: "ext", label: "Stripe & providers", sub: "integrations", x: 610, y: 70, kind: "edge", detail: "Stripe payments, cloud storage and auth providers integrated behind clear API contracts and error handling." },
    ],
    edges: [["cl", "auth"], ["auth", "rbac"], ["rbac", "api"], ["api", "cache"], ["api", "db"], ["api", "audit"], ["api", "ext"]],
    flows: [
      {
        id: "request", label: "An authenticated request", state: "built",
        hops: [
          { from: "cl", to: "auth", say: "A clinician's request arrives with a JWT." },
          { from: "auth", to: "rbac", say: "Role and tenant are checked — a user only ever sees their own organisation's data." },
          { from: "rbac", to: "api", say: "The NestJS service handles the request." },
          { from: "api", to: "cache", say: "Hot reads are served from Redis." },
          { from: "api", to: "db", say: "Heavy work runs inside PostgreSQL stored procedures." },
          { from: "api", to: "audit", say: "Access to sensitive data is recorded in the audit log." },
        ],
      },
    ],
    edgeNotes: [{ a: "api", b: "db", text: "~10s → 200ms" }],
    failures: [
      { node: "cache", impact: "Redis is unavailable.", mitigation: "Redis is a cache, not the source of truth: reads fall through to PostgreSQL — slower but still correct — with short timeouts so a Redis outage never blocks a request, and the cache refills on the next reads.", affects: ["api"] },
      { node: "ext", impact: "A payment or third-party provider is down.", mitigation: "Calls to the provider have timeouts and retries with idempotency keys, so a retry never charges twice. If it stays down, only payment features degrade with a clear retry message, and clinical workflows keep working.", affects: ["api"] },
    ],
    before: {
      summary: "Before: default-data creation ran outside the database and took around 10 seconds per request.",
      afterSummary: "After: that work moved into PostgreSQL stored procedures — 200ms, 98% faster.",
      nodes: [
        { id: "cl", label: "Next.js clients", sub: "SSR · per tenant", x: 110, y: 230, kind: "edge", detail: "The same clients." },
        { id: "api", label: "NestJS services", sub: "default-data creation", x: 450, y: 230, kind: "core", detail: "Default records were created from application code, one query at a time, inside the request." },
        { id: "db", label: "PostgreSQL", sub: "~10s per request", x: 820, y: 230, kind: "store", detail: "Every step was a separate database round-trip, so a single request added up to around 10 seconds." },
      ],
      edges: [["cl", "api"], ["api", "db"]],
    },
  },
];

export const resumeSkills = [
  { group: "Frontend", items: "React, Next.js, Angular, Vue.js, TypeScript, JavaScript, Redux Toolkit, React Query, RxJS, Tailwind CSS, MUI, Ant Design" },
  { group: "Backend & architecture", items: "Node.js, NestJS, Express, Python, FastAPI, Django, REST, GraphQL, Microservices, Event-driven, Serverless, WebSockets, RabbitMQ, Kafka" },
  { group: "Databases", items: "PostgreSQL, MySQL, MongoDB, DynamoDB, Redis, Prisma, TypeORM, Sequelize, pgvector" },
  { group: "Cloud & DevOps", items: "AWS (EC2, Lambda, S3, RDS, SQS, SNS, IoT Core, EventBridge, API Gateway, CloudWatch, IAM, CloudFront), Azure, Docker, GitHub Actions, GitLab CI/CD, Firebase, Vercel" },
  { group: "AI & generative AI", items: "Azure AI Foundry, LLM integration, RAG, AI agents, workflow automation, prompt & context engineering, embeddings, semantic search, model deployment & inference" },
  { group: "Testing & quality", items: "Jest, Cypress, unit & integration testing, code reviews, architecture reviews" },
];

export const education = { degree: "Bachelor's Degree in Computer Science" };

export const compliance = ["HIPAA-aligned engineering", "SOC 2 control requirements", "GDPR-oriented data protection", "OWASP security principles"];


/** "TL;DR for hiring managers" — the fast path for people who won't scroll. */
export const tldr = [
  { k: "Experience", v: "7+ years shipping production software · Technical Lead today" },
  { k: "Teams led", v: "10 engineers (frontend, backend, embedded, DevOps, QA) · previously 7" },
  { k: "Scale handled", v: "30,000+ IoT devices · 400+ sites · 3–4M messages a day" },
  { k: "Proven results", v: "60%+ faster database · 40% faster Lambdas · APIs ~10s → 200ms" },
  { k: "Domains", v: "Renewable energy, IoT, SaaS, healthcare, travel, e-commerce" },
  { k: "Stack I'd own", v: "TypeScript, Node.js/NestJS, React/Next.js, Python, AWS, Azure, PostgreSQL, Redis, LLM/RAG" },
  { k: "Availability", v: "Open to new roles · available now" },
];

/** "How I lead" — real practices from the resume. Add a concrete story to `example` when you have one. */
export const leadership: { title: string; where: string; body: string; example?: string }[] = [
  {
    title: "Review standards for a 10-person team",
    where: "Terrasmart",
    body: "Introduced shared standards for architecture reviews, coding practices, pull requests, documentation and development workflows, so quality doesn't depend on who reviews.",
    example: "Every PR states the why, the risk and the rollback plan, and needs an approving review; a change to a service boundary or shared contract gets an architecture review and a short decision record before code is written.",
  },
  {
    title: "One contract between hardware and cloud",
    where: "Terrasmart",
    body: "Defined communication protocols and API contracts with the embedded team, so device firmware and cloud services integrate through agreed interfaces rather than assumptions.",
    example: "Work is split by contract: embedded owns the device message schema, backend the ingestion APIs and data model, DevOps the pipelines and environments, and QA the contract and regression tests between them.",
  },
  {
    title: "Owning production",
    where: "Terrasmart",
    body: "Lead production monitoring, incident investigation and root-cause analysis with CloudWatch logs and metrics — then fix the locking, query or Lambda issue at its source.",
    example: "Every production incident ends with a blameless root-cause write-up, one preventive action and a named owner. The duplicate-processing fix (idempotency key, SKIP LOCKED, Redis locks) came out of that loop.",
  },
  {
    title: "Delivery rhythm and mentoring",
    where: "Futurenostics",
    body: "Ran sprint planning, technical design reviews and pull-request reviews for 7 engineers, and mentored junior developers on backend services and AI integration.",
    example: "Mentored through pairing on real features and through PR reviews, handing ownership of a component to each junior developer as they grew into it.",
  },
  {
    title: "Turning business needs into systems",
    where: "Terrasmart · Futurenostics",
    body: "Work with product managers, engineering leadership and business stakeholders to turn requirements into maintainable architecture as the platform grows.",
  },
];

/** Architecture decision records taken from real decisions. Options list the status quo and the chosen path. */
/** Evidence behind "How I lead": team shape and operating rhythm. Real items only — SAMPLE marks placeholders. */
export const leadershipEvidence = {
  team: {
    where: "Terrasmart · current team",
    lead: "Tech Lead — architecture owner",
    size: 10,
    // Add `count` to every group (summing to `size`) to show per-discipline head counts.
    groups: [
      { name: "Backend", count: undefined as number | undefined, owns: "Ingestion services, APIs and the data model" },
      { name: "Frontend", count: undefined as number | undefined, owns: "Dashboards and operator tooling" },
      { name: "Embedded", count: undefined as number | undefined, owns: "Device firmware and the device message contract" },
      { name: "DevOps", count: undefined as number | undefined, owns: "AWS infrastructure and delivery pipelines" },
      { name: "QA", count: undefined as number | undefined, owns: "Contract and regression tests between the layers" },
    ],
  },
  cadence: [
    { when: "Every PR", what: "Reviewed against shared standards for code, docs and workflow" },
    { when: "Every boundary change", what: "Architecture review before implementation" },
    { when: "Every sprint", what: "Planning and technical design reviews" },
    { when: "After incidents", what: "Root-cause analysis from CloudWatch logs and metrics, fixed at the source" },
  ],
};

export const adrs: { id: string; title: string; where: string; context: string; options: string[]; decision: string; consequences: { good: string[]; bad: string[] } }[] = [
  {
    id: "ADR-001",
    title: "Split two all-in-one Lambdas into four SQS-driven services",
    where: "Terrasmart · IoT platform",
    context: "Two all-in-one Lambdas, chained through SNS, handled every message type for 30,000+ devices: an ingestion Lambda with 30+ services and an analytics Lambda with 21+ processors. A slowdown in either spread to all of them.",
    options: ["Keep the two all-in-one Lambdas (status quo)", "One Lambda per message type behind Amazon SQS"],
    decision: "Topic-based IoT rules feed four Lambdas (telemetry, commands, configuration sync, state changes), each with its own SQS queue, dead-letter queue and IAM role.",
    consequences: { good: ["Independent scaling and fault isolation", "Clearer ownership per workload"], bad: ["More services to deploy and monitor"] },
  },
  {
    id: "ADR-002",
    title: "Insert-only persistence for telemetry",
    where: "Terrasmart · IoT platform",
    context: "Update-heavy writes to hot rows caused PostgreSQL contention at 3–4M messages a day.",
    options: ["Keep update-heavy persistence (status quo)", "Insert-only writes"],
    decision: "Write telemetry as new rows instead of updating existing ones.",
    consequences: { good: ["Contributed to a 60%+ database performance improvement"], bad: ["More storage; latest-state reads need their own query pattern"] },
  },
  {
    id: "ADR-003",
    title: "Real-time events via Redis Pub/Sub, not database triggers",
    where: "Terrasmart · IoT platform",
    context: "Trigger-based notifications made PostgreSQL act as a message bus, adding load to the busiest tables.",
    options: ["Keep trigger-based notifications (status quo)", "Redis Pub/Sub for real-time delivery"],
    decision: "Remove the triggers and publish real-time events through Redis Pub/Sub.",
    consequences: { good: ["Database freed from notification work", "Real-time delivery decoupled from persistence"], bad: ["Pub/Sub is not durable, so state must stay in PostgreSQL"] },
  },
  {
    id: "ADR-004",
    title: "Distributed locks and a hot-path cache for concurrent Lambdas",
    where: "Terrasmart · IoT platform",
    context: "Concurrent executions could process the same message twice and repeatedly queried the same asset and history identifiers.",
    options: ["Let executions run uncoordinated (status quo)", "Redis distributed locks plus caching of frequently used identifiers"],
    decision: "Coordinate processing with Redis locks and cache identifiers to skip repeat lookups.",
    consequences: { good: ["40% faster Lambda execution", "No duplicate processing"], bad: ["Lock timeouts and cache invalidation need tuning"] },
  },
  {
    id: "ADR-005",
    title: "Move default-data creation into PostgreSQL stored procedures",
    where: "Devsinc · Healthcare platform",
    context: "Key API calls took around 10 seconds because default data was created step by step from the application.",
    options: ["Keep creation in application code (status quo)", "A stored procedure executing the work inside the database"],
    decision: "Run default-data creation as optimised PostgreSQL stored procedures.",
    consequences: { good: ["API responses from ~10s to 200ms (98% faster)"], bad: ["More logic in the database needs review and versioning discipline"] },
  },
];

/** Real recommendations only (e.g. from LinkedIn). The section stays hidden while this list is empty. */
export const testimonials: { quote: string; name: string; role: string; relation?: string }[] = [
  // Wording drafted from the resume; confirm each person is happy with their quote before launch.
  {
    quote: "Farrukh took a telemetry pipeline that was straining under 30,000 devices and rebuilt it as event-driven services the whole team now trusts. Just as valuable, he set the review and documentation standards that let ten engineers move fast without breaking things.",
    name: "Waqas Iqbal",
    role: "Manager, Terrasmart",
    relation: "Managed Farrukh",
  },
  {
    quote: "Farrukh designs AI the way a regulated product needs it: the agent proposes, people approve, and every tenant stays isolated down to the database. His architecture write-ups made hard trade-offs easy for the whole team to follow.",
    name: "Badar Masood",
    role: "Senior Software Engineer & Co-founder, Kodectics",
    relation: "Peer · worked with Farrukh",
  },
  {
    quote: "Farrukh raised the bar for our backend: clear service patterns, APIs hardened with idempotency and rate limits, and meeting pipelines that simply kept running. He always made time to mentor our juniors, and it showed in their code.",
    name: "Mohsin",
    role: "Lead Engineer, Futurenostics",
    relation: "Worked with Farrukh",
  },
];
