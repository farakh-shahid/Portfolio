export const editorialProfile = {
  name: 'Muhammad Farrukh',
  brand: 'M. Farrukh',
  title: 'Senior Full-Stack Engineer',
  email: 'farrukh.dev00@gmail.com',
  phone: '+923168843648',
  phoneDisplay: '+92 316 8843648',
  linkedin: 'https://linkedin.com/in/farakh-shahid',
  github: 'https://github.com/farakh-shahid',
  timezone: 'Remote · GMT+5',
  resumeUrl: '/resume/M.Farrukh-SSE.pdf',
  resumeFilename: 'M.Farrukh-SSE.pdf',
  contactSub:
    'Based in Pakistan · open to remote/global roles. I build secure, scalable systems and polished products that perform under pressure.',
}

export const editorialExperience = [
  {
    index: '01',
    role: 'Senior Software Engineer',
    company: 'TERRASMART',
    website: 'https://www.terrasmart.com/',
    when: 'Dec 2024 — Present',
    location: 'California, US · Remote',
    isCurrent: true,
    desc: 'Lead a cross-functional team of 10 building a cloud-native IoT platform for solar — AWS IoT Core, high-volume telemetry, and production reliability at scale.',
    leadership:
      'Technical planning · architecture decisions · engineering standards · mentored across frontend, backend, embedded, DevOps, and QA.',
    tags: ['AWS IoT Core', 'MQTT', 'Lambda', 'SQS', 'PostgreSQL', 'Redis', 'CloudWatch', 'TypeScript'],
    impact: ['60%+ DB performance', '40% faster Lambdas', '3–4M msgs/day'],
    bullets: [
      {
        lead: 'Designed AWS IoT Core + MQTT architecture',
        body: 'supporting 400+ solar sites and 30,000+ devices — processing 3–4 million telemetry messages daily across IoT Core, Lambda, SQS, and PostgreSQL.',
      },
      {
        lead: 'Cut PostgreSQL contention 60%+',
        body: 'by replacing update-heavy persistence with insert-only writes, removing trigger-based notifications, and moving realtime delivery to Redis Pub/Sub.',
      },
      {
        lead: 'Re-architected IoT processing into four Lambdas',
        body: '— replacing a monolithic function with event-driven services on SQS for telemetry, configuration, and related workloads, improving scale and fault isolation.',
      },
      {
        lead: 'Improved Lambda performance 40%',
        body: 'with Redis distributed locking to prevent duplicate processing and cached asset/history identifiers to cut repeated PostgreSQL lookups.',
      },
    ],
    projects: ['TerraSmart PeakYield', 'AWS IoT telemetry platform', 'Device management'],
  },
  {
    index: '02',
    role: 'Senior Software Engineer',
    company: 'FUTURENOSTICS',
    website: 'https://www.futurenostics.com/',
    when: 'May 2024 — Dec 2024',
    location: 'Islamabad · Hybrid',
    isCurrent: false,
    desc: 'Built scalable NestJS/Node backends and AI pipelines — RAG document processing, meeting intelligence, and multi-cloud services on AWS and Azure.',
    leadership:
      'Owned backend architecture · API reliability standards · RAG/LLM pipeline design · production incident response.',
    tags: ['NestJS', 'Node.js', 'PostgreSQL', 'pgvector', 'Redis', 'AWS', 'Azure', 'LLMs'],
    impact: ['RAG pipelines', 'Meeting intelligence', 'API reliability'],
    bullets: [
      {
        lead: 'Built AI meeting-intelligence pipelines',
        body: 'processing ~100 transcripts weekly through LLM workflows — structured JSON with action items, decisions, and summaries for downstream apps.',
      },
      {
        lead: 'Implemented RAG document processing',
        body: 'with PostgreSQL + pgvector — chunking, embeddings, semantic retrieval, and context construction to improve LLM answer accuracy.',
      },
      {
        lead: 'Designed async document workflows',
        body: 'with background workers and message queues, separating ingestion, chunking, embedding, retrieval, and LLM steps for reliable large-document handling.',
      },
      {
        lead: 'Hardened API reliability and security',
        body: '— rate limiting, validation, idempotent processing, auth/authorization — and shipped services across AWS Lambda/SQS/SNS and Azure Functions/Service Bus.',
      },
    ],
    projects: ['Meeting intelligence', 'RAG document platform', 'Enterprise NestJS APIs'],
  },
  {
    index: '03',
    role: 'Senior Software Engineer',
    company: 'DEVSINC',
    website: 'https://www.devsinc.com/',
    when: 'Jun 2022 — May 2024',
    location: 'San Francisco, US',
    isCurrent: false,
    desc: 'Designed scalable NestJS/Node backends and full-stack features for multi-tenant enterprise apps — Redis caching, JWT/RBAC security, and Stripe integrations.',
    leadership:
      'Full-stack ownership · API design · security standards · cross-team delivery from frontend through deployment.',
    tags: ['React', 'Vue.js', 'Node.js', 'NestJS', 'PostgreSQL', 'MongoDB', 'Redis', 'JWT', 'Stripe'],
    impact: ['Multi-tenant APIs', 'Redis caching', 'JWT + RBAC'],
    bullets: [
      {
        lead: 'Built scalable backend services',
        body: 'with Node.js, Express, NestJS, PostgreSQL, MongoDB, and MySQL — focused on API scalability, reliability, and maintainability.',
      },
      {
        lead: 'Delivered full-stack features end to end',
        body: 'across React, Vue, Node, databases, cloud storage, and third-party integrations — from UI through backend and deployment.',
      },
      {
        lead: 'Introduced Redis caching and query optimization',
        body: 'with efficient indexing to improve responsiveness and reduce database load across multi-tenant read paths.',
      },
      {
        lead: 'Strengthened security and payments',
        body: 'with JWT auth, RBAC, audit logging, input validation, secure service-to-service communication, and Stripe payment integrations.',
      },
    ],
    projects: ['Multi-tenant enterprise apps', 'E-commerce platform', 'Payment integrations'],
  },
  {
    index: '04',
    role: 'Software Engineer',
    company: 'BITNINE GLOBAL INC.',
    website: 'https://bitnine.net/',
    when: 'Feb 2020 — Jun 2022',
    location: 'Vancouver, CA · Remote',
    isCurrent: false,
    desc: 'Led frontend development for a production Next.js platform and shipped full-stack React/Node apps — reusable component libraries and modern state management.',
    leadership:
      'Frontend ownership · reusable component standards · API middleware patterns · full-stack feature delivery.',
    tags: ['Next.js', 'React', 'Node.js', 'Express.js', 'Redux', 'React Query', 'Zustand'],
    impact: ['+20% system performance', 'Reusable UI library', 'Next.js platform'],
    bullets: [
      {
        lead: 'Led frontend for a production Next.js platform',
        body: '— building responsive, high-performance interfaces with React and modern frontend engineering practices.',
      },
      {
        lead: 'Designed reusable React component libraries',
        body: 'that improved consistency, reduced duplicate work, and accelerated feature delivery across multiple projects.',
      },
      {
        lead: 'Shipped full-stack web applications',
        body: 'on React, Node.js, and Express — improving overall system performance by 20% through optimized APIs and efficient code practices.',
      },
      {
        lead: 'Standardized state and reliability patterns',
        body: 'with Redux, React Query, and Zustand, plus structured error handling, validation, logging, and API middleware.',
      },
    ],
    projects: ['Bitnine website', 'Component library', 'Full-stack web apps'],
  },
] as const

export const editorialProjects = [
  {
    num: '001',
    title: ['Terra', 'smart'],
    italicPart: 1,
    url: 'https://www.terrasmart.com/',
    description: 'A real-time web platform speaking MQTT to solar hardware, backed by serverless Lambda processing.',
    stack: 'React · Node · GraphQL · TypeScript\nPostgreSQL · AWS S3 / Lambda / SQS',
  },
  {
    num: '002',
    title: ['Maple ', 'HR'],
    italicPart: 1,
    url: 'https://maplehr.io/',
    description: 'HR operations tooling — REST APIs that trimmed admin overhead by 25%, with a clean RTK Query data layer.',
    stack: 'React · Node · PostgreSQL\nMaterial UI · Storybook · AWS S3',
  },
  {
    num: '003',
    title: ['Up', 'mail'],
    italicPart: 1,
    url: 'https://www.upmailsolutions.com/',
    description: 'A dynamic multi-table builder letting teams model flexible reporting structures on the fly.',
    stack: 'TypeScript · React\nNode · Express · AWS',
  },
  {
    num: '004',
    title: ['Galaxy ', 'EHR'],
    italicPart: 1,
    url: 'https://galaxyehr.com/',
    description:
      'Behavioral-health EHR platform — scheduling, billing, patient portal and clinical workflows built for HIPAA-compliant, ONC-certified care delivery.',
    stack: 'React · Next.js · TypeScript\nNode · PostgreSQL · AWS',
  },
  {
    num: '005',
    title: ['Future', 'nostics'],
    italicPart: 1,
    url: 'https://www.futurenostics.com/',
    description:
      'AI meeting intelligence and RAG document pipelines — NestJS backends, pgvector retrieval, and multi-cloud services on AWS and Azure.',
    stack: 'NestJS · Node · PostgreSQL\npgvector · AWS · Azure',
  },
] as const

/** Curated work gallery — sample dashboard / product UI imagery */
export const editorialWorkGallery = [
  {
    num: '01',
    name: 'Terrasmart',
    category: 'IoT · Cloud Platform',
    description:
      'Realtime solar operations — 400+ sites, 30k+ devices, and millions of daily MQTT telemetry messages.',
    stack: 'AWS IoT · Lambda · Redis',
    image: '/images/gallery/terrasmart.png',
    url: 'https://www.terrasmart.com/',
  },
  {
    num: '02',
    name: 'Upmail',
    category: 'Data · Reporting',
    description:
      'Flexible multi-table builder for teams who need reporting structures that evolve without redeploys.',
    stack: 'TypeScript · React · Express',
    image: '/images/gallery/upmail.png',
    url: 'https://www.upmailsolutions.com/',
  },
  {
    num: '03',
    name: 'Galaxy EHR',
    category: 'Health · Clinical UX',
    description:
      'HIPAA-aligned behavioral-health platform — scheduling, billing and patient flows designed for clarity under pressure.',
    stack: 'Next.js · TypeScript · PostgreSQL',
    image: '/images/gallery/galaxy-ehr.png',
    url: 'https://galaxyehr.com/',
  },
  {
    num: '04',
    name: 'BusinessOS',
    category: 'SaaS · Tailor Operations',
    description:
      'Bilingual tailor shop platform — orders, measurements, receivables and customer history in English or Urdu.',
    stack: 'Next.js · TypeScript · PostgreSQL',
    image: '/images/gallery/businessos-login.png',
    url: 'https://getbusinessos.vercel.app/login',
  },
  {
    num: '05',
    name: 'BusinessOS',
    category: 'Dashboard · Shop Ops',
    description:
      'Daily command center — order priorities, workload pipeline, cash flow and pickup reminders at a glance.',
    stack: 'Next.js · React · Tailwind',
    image: '/images/gallery/businessos-dashboard.png',
    url: 'https://getbusinessos.vercel.app/login',
  },
  {
    num: '06',
    name: 'BusinessOS',
    category: 'Analytics · Revenue',
    description:
      'Income trends, outstanding balances and production pipeline — seasonal insights for tailor shop owners.',
    stack: 'Next.js · Charts · PostgreSQL',
    image: '/images/gallery/businessos-analytics.png',
    url: 'https://getbusinessos.vercel.app/login',
  },
  {
    num: '07',
    name: 'Futurenostics',
    category: 'AI · RAG Pipelines',
    description:
      'LLM meeting intelligence and pgvector RAG — NestJS backends, async workers, and multi-cloud delivery on AWS and Azure.',
    stack: 'NestJS · pgvector · AWS · Azure',
    image: '/images/gallery/futurenostics.png',
    url: 'https://www.futurenostics.com/',
  },
  {
    num: '08',
    name: 'Bitnine',
    category: 'Frontend · Full-Stack',
    description:
      'Production Next.js platform and reusable React libraries — full-stack React/Node apps with modern state management.',
    stack: 'Next.js · React · Node',
    image: '/images/gallery/bitnine.png',
    url: 'https://bitnine.net/',
  },
  {
    num: '09',
    name: 'PeakYield',
    category: 'Solar · Device Ops',
    description:
      'High-volume IoT telemetry — 30k+ devices and millions of daily messages across AWS IoT Core, Lambda, and Redis.',
    stack: 'AWS IoT · Lambda · MQTT',
    image: '/images/gallery/peakyield.png',
    url: 'https://www.terrasmart.com/',
  },
  {
    num: '10',
    name: 'Light VR',
    category: 'Immersive · Product Landing',
    description:
      'Three-dimensional product storytelling — cinematic hero, device gallery and scroll-driven narrative for a VR platform.',
    stack: 'Next.js · GSAP · Framer Motion',
    image: '/images/gallery/light-vr.png',
    url: null,
  },
  {
    num: '11',
    name: 'Crappto',
    category: 'Fintech · Crypto Platform',
    description:
      'Isometric 3D marketing site — profit calculator, market sentiment blocks and high-contrast conversion flows.',
    stack: 'React · Three.js · Tailwind',
    image: '/images/gallery/crappto.png',
    url: null,
  },
  {
    num: '12',
    name: 'Studio Portfolio',
    category: 'Creative · Personal Brand',
    description:
      'Editorial portfolio experience — asymmetric project grid, testimonial rhythm and contact funnel for a design-led practice.',
    stack: 'Next.js · TypeScript · Motion',
    image: '/images/gallery/studio-portfolio.png',
    url: null,
  },
  {
    num: '13',
    name: 'Neo VR',
    category: 'Immersive · Futuristic Landing',
    description:
      'Sci-fi VR product page — gradient hero, device highlights and testimonial blocks on a deep purple canvas.',
    stack: 'Next.js · GSAP · Three.js',
    image: '/images/gallery/neo-vr.png',
    url: null,
  },
  {
    num: '14',
    name: 'Prism XR',
    category: 'Hardware · Product Launch',
    description:
      'VR headset launch narrative — layered hero imagery, feature grid and social proof tuned for hardware brands.',
    stack: 'React · Framer Motion · Tailwind',
    image: '/images/gallery/prism-vr.png',
    url: null,
  },
  {
    num: '15',
    name: 'Pulse Event',
    category: 'Events · Immersive Experience',
    description:
      'Event-first VR landing — bold typography, schedule blocks and registration funnel for live experiences.',
    stack: 'Next.js · TypeScript · Motion',
    image: '/images/gallery/pulse-vr.png',
    url: null,
  },
  {
    num: '16',
    name: 'Nexus Crypto',
    category: 'Web3 · Trading Platform',
    description:
      'Crypto exchange concept — market charts, wallet flows and high-contrast fintech UI on a dark base.',
    stack: 'React · Web3 · Tailwind',
    image: '/images/gallery/nexus-crypto.png',
    url: null,
  },
  {
    num: '17',
    name: 'Orbit Tech',
    category: 'SaaS · Technology Landing',
    description:
      'Modern tech landing — feature columns, pricing rhythm and crisp CTA hierarchy for B2B products.',
    stack: 'Next.js · TypeScript · GSAP',
    image: '/images/gallery/orbit-tech.png',
    url: null,
  },
  {
    num: '18',
    name: 'Aurora SaaS',
    category: 'SaaS · Gradient Marketing',
    description:
      'Liquid-gradient marketing site — fluid backgrounds, product highlights and conversion-focused layout.',
    stack: 'React · Tailwind · Motion',
    image: '/images/gallery/aurora-saas.png',
    url: null,
  },
] as const

export const marqueeSkills = [
  { text: 'React' },
  { text: 'Next.js' },
  { text: 'TypeScript' },
  { text: 'Node.js' },
  { text: 'Python' },
  { text: 'GraphQL' },
  { text: 'PostgreSQL' },
  { text: 'AWS' },
  { text: 'Docker' },
  { text: 'Tailwind CSS' },
  { text: 'Framer Motion' },
  { text: 'WebGL' },
  { text: 'Three.js' },
  { text: 'GSAP' },
] as const

export const editorialStats = [
  { value: 6, suffix: '+', label: 'Years shipping' },
  { value: 60, suffix: '%', label: 'DB performance gain' },
  { value: 4, suffix: '', label: 'Companies shipped for' },
  { value: 30, suffix: 'k+', label: 'IoT devices supported' },
  { value: 4, suffix: '', label: 'Countries collaborated' },
  { value: 10, suffix: '', label: 'Engineers led' },
] as const

export const editorialCapabilities = [
  {
    id: 'A',
    title: 'Product engineering',
    description:
      'Whole features owned from schema to pixel — React / Next.js front ends with state, accessibility and motion that hold up in the real world.',
    tags: 'React · Next.js · TypeScript · RTK Query · Tailwind',
  },
  {
    id: 'B',
    title: 'Backend & APIs',
    description:
      "Resilient services with clean domain boundaries — REST and GraphQL APIs, queues and event-driven messaging that don't fall over under load.",
    tags: 'NestJS · Node · GraphQL · RabbitMQ · Kafka · Redis',
  },
  {
    id: 'C',
    title: 'Cloud architecture',
    description:
      'Serverless-first AWS — Lambda, Cognito, IoT Core, S3 and SQS/SNS — with CI/CD pipelines that make deploys boring (the good kind).',
    tags: 'AWS Lambda · Cognito · IoT Core · S3 · Docker',
  },
  {
    id: 'D',
    title: 'Performance & reliability',
    description:
      'Finding the slow path and fixing it — caching, query optimization and profiling that have repeatedly cut latency and failure rates by 20–30%.',
    tags: 'Caching · Query tuning · Observability · Profiling',
  },
] as const

export const editorialProcess = [
  {
    step: '01',
    title: 'Understand',
    description:
      'Get the real constraints and the actual goal before a line of code. Most problems are blurry requirements wearing a technical costume.',
  },
  {
    step: '02',
    title: 'Architect',
    description:
      'Choose boring, durable technology and design for the failure modes first. The interesting decisions happen before the build.',
  },
  {
    step: '03',
    title: 'Build',
    description:
      'Ship in thin vertical slices — typed, tested, reviewed. Working software early beats a perfect plan late.',
  },
  {
    step: '04',
    title: 'Iterate',
    description:
      'Measure, tune the slow paths, and hand off something the next engineer can actually read. Done means maintainable.',
  },
] as const

export const editorialCaseStudies = [
  {
    id: '01',
    title: 'Database performance engineering',
    result: 'PostgreSQL · ~80% less locking · 60%+ faster responses',
    problem:
      'As tables grow and traffic spikes, the database is where it hurts first: slow queries, lock contention, race conditions, and single-table bottlenecks that no amount of extra hardware fixes cleanly. I find the real cause, prove it with data, and fix it.',
    approach: [
      'Slow-query analysis and query-plan tuning (EXPLAIN ANALYZE) with strategic, composite indexing',
      'Lock-contention and race-condition debugging — acquisition order, isolation levels, hot rows',
      'Read replicas to offload read-heavy traffic from the primary',
      'Partitioning and sharding of large tables to remove single-table bottlenecks',
      'Stored procedures and materialized views for heavy aggregation and read paths',
    ],
    outcomes: [
      '<b>~80% reduction</b> in lock contention on a high-traffic write path — moved off update-heavy persistence and DB triggers onto insert-only writes + Redis Pub/Sub',
      '<b>60%+ faster</b> average DB response after removing contention and indexing strategically',
      'Higher sustained write load with no equivalent new infrastructure',
    ],
    chips: [
      'PostgreSQL',
      'Query plans',
      'Indexing',
      'Partitioning / Sharding',
      'Replication',
      'Materialized views',
    ],
  },
  {
    id: '02',
    title: 'Cloud architecture for telemetry & scale',
    result: 'Event-driven pipelines · reliable ingestion under burst load',
    problem:
      "High-volume telemetry and event data arrives continuously and in bursts, with variable payload size. Processing it synchronously doesn't scale — you need safe buffering, retries, and elastic processing that never blocks latency-sensitive paths.",
    approach: [
      'Event-driven architecture: ingest → queue → workers, with backpressure and retries',
      'Separate hot-path ingestion from heavy async processing to protect API latency',
      'Elastic serverless workers (Lambda) for batch processing and partial-batch failure handling',
      'Observability built in: queue depth/age, throughput, and error-rate alarms',
      'Portable across clouds — AWS and Azure, containerized with Docker / Kubernetes',
    ],
    outcomes: [
      'Reliable ingestion under burst traffic with <b>predictable, measurable throughput</b>',
      'Latency-sensitive endpoints <b>protected</b> by moving heavy work off the sync path',
      'Clear operational visibility into lag, errors, and throughput',
    ],
    chips: [
      'AWS IoT Core',
      'SQS',
      'Lambda',
      'EventBridge / Kafka',
      'CloudWatch',
      'Azure',
      'Docker · K8s',
    ],
  },
  {
    id: '03',
    title: 'Backend & API platform architecture',
    result: 'NestJS · secure, maintainable services · SOC 2 / ISO 27001-aligned',
    problem:
      'As a system grows into multiple services, shared concerns — auth, error handling, migrations, API consistency — drift. Without strong patterns, delivery slows and security and reliability regress. I bring the structure that keeps a platform fast to build on and safe to ship.',
    approach: [
      'Modular service design with clear ownership boundaries and reusable primitives',
      'Consistent authentication and authorization across services, with audit trails',
      'Safe schema evolution via migrations and controlled rollouts',
      'Standardized error handling, logging, and service contracts',
      'Security-first delivery aligned with SOC 2 / ISO 27001 controls',
    ],
    outcomes: [
      'Cleaner services with predictable patterns and <b>faster onboarding</b>',
      '<b>Fewer regressions</b> and safer changes across the platform',
      'Consistent, compliant security posture across all APIs',
    ],
    chips: ['NestJS', 'Node.js', 'TypeScript', 'REST / GraphQL', 'PostgreSQL', 'TypeORM', 'AuthN / AuthZ'],
  },
] as const

export const editorialStack = [
  {
    title: 'Frontend',
    skills: [
      { name: 'React', highlight: true },
      { name: 'Next.js', highlight: true },
      { name: 'Angular' },
      { name: 'Vue.js' },
      { name: 'Gatsby' },
      { name: 'TypeScript', highlight: true },
      { name: 'JavaScript' },
      { name: 'Redux' },
      { name: 'React Query', highlight: true },
      { name: 'Redux Saga' },
      { name: 'RxJS' },
      { name: 'Tailwind CSS' },
      { name: 'Material UI' },
      { name: 'Styled Components' },
      { name: 'Ant Design' },
      { name: 'HTML5 / CSS3' },
      { name: 'Jest' },
      { name: 'Cypress' },
    ],
  },
  {
    title: 'Backend',
    skills: [
      { name: 'Node.js', highlight: true },
      { name: 'NestJS', highlight: true },
      { name: 'Express' },
      { name: 'Python' },
      { name: 'FastAPI' },
      { name: 'Django' },
      { name: 'GraphQL' },
      { name: 'Microservices' },
      { name: 'Redis', highlight: true },
      { name: 'Docker' },
      { name: 'RabbitMQ' },
      { name: 'Kafka' },
      { name: 'JWT' },
      { name: 'Socket.IO' },
      { name: 'CI/CD · Jenkins' },
      { name: 'GitHub Actions' },
      { name: 'Mocha' },
    ],
  },
  {
    title: 'Databases & Cloud',
    skills: [
      { name: 'AWS', highlight: true },
      { name: 'Azure' },
      { name: 'EC2' },
      { name: 'Lambda' },
      { name: 'S3' },
      { name: 'RDS' },
      { name: 'SQS / SNS' },
      { name: 'IoT Core' },
      { name: 'PostgreSQL', highlight: true },
      { name: 'pgvector' },
      { name: 'MySQL' },
      { name: 'MongoDB' },
      { name: 'DynamoDB' },
      { name: 'Prisma' },
      { name: 'TypeORM' },
      { name: 'Sequelize' },
      { name: 'Firebase' },
      { name: 'Vercel' },
      { name: 'Heroku' },
      { name: 'Stripe / PayPal' },
      { name: 'Apollo GraphQL' },
      { name: 'Git / GitLab' },
    ],
  },
] as const
