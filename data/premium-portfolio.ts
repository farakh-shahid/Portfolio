export const premiumProfile = {
  name: 'Muhammad Farrukh',
  title: 'Senior Full-Stack Engineer',
  headline: 'Muhammad Farrukh — Senior Full-Stack Engineer.',
  subline:
    'Builds event-driven AWS systems, high-performance NestJS/Node backends, and refined React/Next.js interfaces.',
  email: 'farrukh.dev00@gmail.com',
  phone: '+92-316-8843648',
  phoneDisplay: '+92 316 8843648',
  linkedin: 'https://linkedin.com/in/farakh-shahid',
  yearsExperience: '6+',
}

export const premiumAbout =
  'Senior full-stack engineer with 6+ years building production web apps, cloud-native platforms, IoT systems, and AI/RAG pipelines — TypeScript, React, Next.js, Node, NestJS, PostgreSQL, Redis, AWS, and Azure.'

export const premiumSkills = [
  {
    group: 'Frontend',
    items: [
      'React',
      'Next.js',
      'Angular',
      'Vue',
      'Redux',
      'RTK Query',
      'React Query',
      'Redux Saga',
      'TypeScript',
      'Tailwind',
      'MUI',
      'Ant Design',
      'Styled Components',
      'RxJS',
      'Jest',
      'Cypress',
      'Gatsby',
    ],
  },
  {
    group: 'Backend',
    items: [
      'Node.js',
      'NestJS',
      'Express',
      'GraphQL (Apollo)',
      'REST',
      'Redis',
      'RabbitMQ',
      'Kafka',
      'JWT',
      'Microservices',
      'Docker',
      'CI/CD (Jenkins, GitHub Actions)',
    ],
  },
  {
    group: 'Cloud & Data',
    items: [
      'AWS (EC2, Lambda, S3, RDS, SQS, SNS, Cognito, IoT Core, Secrets Manager)',
      'GCP',
      'PostgreSQL',
      'MySQL',
      'MongoDB',
      'DynamoDB',
      'Prisma',
      'TypeORM',
      'Sequelize',
      'Stripe/PayPal',
    ],
  },
] as const

export type PremiumExperience = {
  role: string
  company: string
  location: string
  period: string
  outcome: string
  metrics: { value: string; label: string }[]
  stack: string[]
}

export const premiumExperience: PremiumExperience[] = [
  {
    role: 'Senior Software Engineer',
    company: 'Terrasmart',
    location: 'California (US)',
    period: 'Dec 2024–Present',
    outcome:
      'Lead a 10-engineer team; AWS IoT Core + MQTT for 400+ sites / 30k+ devices (3–4M msgs/day); insert-only Postgres + Redis Pub/Sub; four event-driven Lambdas on SQS.',
    metrics: [
      { value: '60%+', label: 'DB performance' },
      { value: '40%', label: 'faster Lambdas' },
    ],
    stack: ['AWS IoT Core', 'MQTT', 'Lambda', 'SQS', 'PostgreSQL', 'Redis'],
  },
  {
    role: 'Senior Software Engineer',
    company: 'Futurenostics',
    location: 'Islamabad',
    period: 'May 2024–Dec 2024',
    outcome:
      'NestJS/Express backends with rate limiting and idempotency; LLM meeting intelligence (~100 transcripts/week); RAG with PostgreSQL + pgvector; AWS + Azure serverless.',
    metrics: [
      { value: 'RAG', label: 'pgvector pipelines' },
      { value: '~100', label: 'transcripts/week' },
    ],
    stack: ['NestJS', 'pgvector', 'PostgreSQL', 'AWS', 'Azure', 'LLMs'],
  },
  {
    role: 'Senior Software Engineer',
    company: 'Devsinc',
    location: 'San Francisco (US)',
    period: 'Jun 2022–May 2024',
    outcome:
      'Scalable Node/NestJS backends and full-stack React/Vue features; Redis caching; JWT/RBAC security; Stripe and multi-tenant API design.',
    metrics: [
      { value: 'JWT', label: 'RBAC security' },
      { value: 'Redis', label: 'caching layer' },
    ],
    stack: ['NestJS', 'React', 'Vue', 'Redis', 'PostgreSQL', 'Stripe'],
  },
  {
    role: 'Software Engineer',
    company: 'Bitnine Global',
    location: 'Vancouver (CA)',
    period: 'Feb 2020–Jun 2022',
    outcome:
      'Led Next.js frontend for a production platform; reusable React libraries; full-stack React/Node/Express apps with Redux, React Query, and Zustand.',
    metrics: [
      { value: '+20%', label: 'system performance' },
      { value: 'UI lib', label: 'reusable components' },
    ],
    stack: ['Next.js', 'React', 'Node.js', 'Express', 'Redux', 'Zustand'],
  },
]

export const premiumProjects = [
  {
    name: 'Terrasmart',
    url: 'https://terrasmart.com',
    description:
      'React front-end + AWS IoT Core (MQTT) real-time comms; serverless AWS Lambda for device orchestration.',
    stack: ['Node', 'GraphQL', 'TypeScript', 'PostgreSQL', 'React', 'AWS'],
  },
  {
    name: 'Maple HR',
    url: 'https://maplehr.io',
    description:
      'REST APIs cutting admin overhead 25%; migrated Redux Thunk → RTK Query for predictable data flows.',
    stack: ['React', 'Node', 'PostgreSQL', 'MUI', 'Storybook', 'TypeScript', 'AWS S3'],
  },
  {
    name: 'Upmail',
    url: 'https://upmailsolutions.com',
    description: 'Dynamic multi-table builder for flexible reporting across complex datasets.',
    stack: ['TypeScript', 'React', 'Node', 'Express', 'AWS'],
  },
] as const

export const premiumNav = [
  { href: '#work', label: 'Work' },
  { href: '#experience', label: 'Experience' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
] as const
