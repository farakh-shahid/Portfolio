import type { Metadata, Viewport } from 'next'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import Providers from '@final/components/Providers'
import { profile, siteSettings } from '@final/lib/content'

const DESCRIPTION =
  'Technical Lead and Software Architect for distributed IoT and AI platforms. 7+ years: event-driven AWS platforms handling 3–4M IoT messages a day, LLM/RAG pipelines and secure multi-tenant SaaS. Leads a team of 10.'

const personJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: 'Technical Lead',
  description: DESCRIPTION,
  url: siteSettings.siteUrl,
  image: `${siteSettings.siteUrl}/og/home.png`,
  email: `mailto:${profile.email}`,
  sameAs: [profile.linkedin, profile.github].filter(Boolean),
  worksFor: { '@type': 'Organization', name: 'Terrasmart' },
  knowsAbout: [
    'Software architecture',
    'Distributed systems',
    'Event-driven architecture',
    'AWS',
    'Azure',
    'Node.js',
    'NestJS',
    'React',
    'Next.js',
    'TypeScript',
    'Python',
    'PostgreSQL',
    'Redis',
    'IoT',
    'RAG',
    'LLM applications',
    'AI governance',
  ],
}

export const metadata: Metadata = {
  title: {
    absolute: `${profile.name} — Technical Lead & Software Architect · Distributed IoT and AI platforms`,
  },
  description: DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: `${profile.name} — Technical Lead & Software Architect`,
    description: DESCRIPTION,
    type: 'profile',
    url: '/',
    images: [{ url: '/og/home.png', width: 1200, height: 630, alt: `${profile.name} — Technical Lead · 30,000+ IoT devices · 3–4M messages/day · 98% faster APIs` }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${profile.name} — Technical Lead & Software Architect`,
    description: DESCRIPTION,
    images: ['/og/home.png'],
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: dark)', color: '#06070a' },
    { media: '(prefers-color-scheme: light)', color: '#f5f7f6' },
  ],
}

export default function FinalPortfolioLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`final-root ${GeistSans.variable} ${GeistMono.variable}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <Providers>{children}</Providers>
    </div>
  )
}
