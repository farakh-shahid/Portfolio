'use client'

import Link from 'next/link'
import { useRef } from 'react'
import {
  editorialCaseStudies,
  editorialExperience,
  editorialProfile,
  editorialProjects,
} from '@/data/editorial-portfolio'
import { useQuietEffects } from '@/components/quiet/use-quiet-effects'

const SECTION_TOTAL = 5

const APPROACH_PILLARS = [
  {
    num: '01',
    title: 'Boundaries before code',
    body: 'Service, tenant, and team boundaries are the expensive decisions. I make them explicit in architecture reviews and ADRs, then revisit them as the product grows.',
  },
  {
    num: '02',
    title: 'Boring infrastructure, sharp product',
    body: 'Managed AWS, queues, observability, and CI/CD by default — so the team spends energy on what users see, not on firefighting the platform.',
  },
  {
    num: '03',
    title: 'AI is software, too',
    body: 'Evals, versioning, access control, and audit logs for every model-backed feature. Governance from day one — RAG, agents, and meeting intelligence included.',
  },
] as const

const CAPABILITY_COLUMNS = [
  {
    label: 'Architecture',
    items: ['Distributed systems', 'Event-driven design', 'IoT platforms', 'Multi-tenant SaaS'],
  },
  {
    label: 'Full-stack',
    items: ['TypeScript', 'React · Next.js', 'Node.js · NestJS', 'PostgreSQL · GraphQL'],
  },
  {
    label: 'Cloud',
    items: ['AWS IoT Core', 'Lambda · SQS / SNS', 'Redis · CloudWatch', 'Docker · CI/CD'],
  },
  {
    label: 'AI engineering',
    items: ['RAG · pgvector', 'Meeting intelligence', 'LLM workflows', 'Azure AI Foundry'],
  },
  {
    label: 'Leadership',
    items: ['Team of 10', 'Mentoring', 'Architecture reviews', 'Delivery standards'],
  },
] as const

const WORK_ITEMS = [
  ...editorialCaseStudies.map((study) => ({
    id: `Case ${study.id}`,
    title: study.title,
    description: study.result,
    meta: study.chips.slice(0, 5).join(' · '),
    href: undefined as string | undefined,
  })),
  {
    id: 'Case 04',
    title: editorialProjects[0].title.join(''),
    description: editorialProjects[0].description,
    meta: editorialProjects[0].stack.replace('\n', ' · '),
    href: editorialProjects[0].url,
  },
]

export function QuietPortfolio() {
  const rootRef = useRef<HTMLDivElement>(null)
  useQuietEffects(rootRef)

  const brandShort = editorialProfile.brand.replace('M. ', '').replace('.', '')

  return (
    <div className="quiet-root" ref={rootRef}>
      <div className="quiet-wrap">
        <header className="quiet-header">
          <a href="#top" className="quiet-brand">
            <strong>{brandShort}</strong>
            <span>{editorialProfile.title}</span>
          </a>
          <nav className="quiet-nav" aria-label="Primary">
            <a href="#work">Work</a>
            <a href="#approach">Approach</a>
            <a href="#experience">Experience</a>
            <a href="#capabilities">Capabilities</a>
            <a href="#contact">Contact</a>
            <Link href="/" className="hide-sm">
              Main site
            </Link>
            <Link href="/classic" className="hide-sm">
              Classic
            </Link>
          </nav>
          <a
            href={editorialProfile.resumeUrl}
            className="quiet-resume"
            target="_blank"
            rel="noopener noreferrer"
          >
            Résumé ↗
          </a>
        </header>

        <section className="quiet-hero" id="top" data-quiet-hero>
          <p className="quiet-kicker" data-quiet-reveal>
            Technical Lead — Cloud, IoT &amp; Full-Stack — Applied AI
          </p>
          <h1 className="quiet-h1" data-quiet-reveal>
            I architect systems that scale, and lead the teams that{' '}
            <span className="quiet-accent">ship them.</span>
          </h1>
          <div className="quiet-hero-row">
            <p className="quiet-lede" data-quiet-reveal>
              7+ years building full-stack platforms, distributed systems, and production AI — from
              AWS IoT telemetry at 3–4M messages a day to governed RAG and meeting intelligence on
              NestJS and PostgreSQL.
            </p>
            <div className="quiet-hero-actions" data-quiet-reveal>
              <a href="#work" className="quiet-btn-dark">
                View selected work
              </a>
              <a href="#contact" className="quiet-btn-ghost">
                Get in touch
              </a>
            </div>
          </div>
        </section>

        <div className="quiet-metrics" data-quiet-reveal>
          <div className="quiet-metric">
            <div className="quiet-metric-label">Experience</div>
            <div className="quiet-metric-value">7+ years in production</div>
          </div>
          <div className="quiet-metric">
            <div className="quiet-metric-label">Focus</div>
            <div className="quiet-metric-value">IoT, cloud &amp; applied AI</div>
          </div>
          <div className="quiet-metric">
            <div className="quiet-metric-label">Leadership</div>
            <div className="quiet-metric-value">10 engineers · cross-functional</div>
          </div>
          <div className="quiet-metric">
            <div className="quiet-metric-label">Status</div>
            <div className="quiet-metric-value quiet-status">
              <span className="quiet-status-dot" aria-hidden="true" />
              Open to Lead &amp; Staff roles · Remote
            </div>
          </div>
        </div>

        <section id="work" data-quiet-section>
          <div className="quiet-section-head">
            <h2 className="quiet-h2">Selected work</h2>
            <span className="quiet-index">
              01 / {String(SECTION_TOTAL).padStart(2, '0')}
            </span>
          </div>
          {WORK_ITEMS.map((item) => {
            const inner = (
              <>
                <span className="quiet-row-case">{item.id}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <div className="quiet-row-meta">{item.meta}</div>
                </div>
                <span className="quiet-arrow" aria-hidden="true">
                  →
                </span>
              </>
            )
            if (item.href) {
              return (
                <a
                  key={item.id}
                  className="quiet-row"
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {inner}
                </a>
              )
            }
            return (
              <article key={item.id} className="quiet-row">
                {inner}
              </article>
            )
          })}
        </section>

        <section id="approach" data-quiet-section>
          <div className="quiet-section-head quiet-section-head--loose">
            <h2 className="quiet-h2">How I approach architecture</h2>
            <span className="quiet-index">
              02 / {String(SECTION_TOTAL).padStart(2, '0')}
            </span>
          </div>
          <div className="quiet-approach-grid">
            {APPROACH_PILLARS.map((pillar) => (
              <article key={pillar.num}>
                <div className="quiet-approach-num">— {pillar.num}</div>
                <h3>{pillar.title}</h3>
                <p>{pillar.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="experience" data-quiet-section>
          <div className="quiet-section-head">
            <h2 className="quiet-h2">Experience</h2>
            <span className="quiet-index">
              03 / {String(SECTION_TOTAL).padStart(2, '0')}
            </span>
          </div>
          {editorialExperience.map((job) => (
            <article className="quiet-exp-row" key={job.index}>
              <div className="quiet-exp-when">{job.when}</div>
              <div className="quiet-exp-body">
                <h3>
                  {job.role}{' '}
                  <span className="quiet-exp-co">
                    ·{' '}
                    <a href={job.website} target="_blank" rel="noopener noreferrer">
                      {job.company}
                    </a>
                  </span>
                </h3>
                <p>{job.desc}</p>
                {job.leadership ? <p>{job.leadership}</p> : null}
                <div className="quiet-exp-impact">
                  {job.impact.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </section>

        <section id="capabilities" data-quiet-section>
          <div className="quiet-section-head quiet-section-head--loose">
            <h2 className="quiet-h2">Capabilities</h2>
            <span className="quiet-index">
              04 / {String(SECTION_TOTAL).padStart(2, '0')}
            </span>
          </div>
          <div className="quiet-caps-grid">
            {CAPABILITY_COLUMNS.map((col) => (
              <div key={col.label}>
                <div className="quiet-caps-label">{col.label}</div>
                {col.items.map((line) => (
                  <span key={line}>
                    {line}
                    <br />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section id="contact" className="quiet-contact" data-quiet-section>
          <div className="quiet-contact-kicker">
            05 / {String(SECTION_TOTAL).padStart(2, '0')} — Contact
          </div>
          <h2>Have a system worth building well?</h2>
          <a className="quiet-email" href={`mailto:${editorialProfile.email}`}>
            {editorialProfile.email}
          </a>
          <p className="quiet-lede" style={{ marginTop: 32, fontSize: 16 }}>
            {editorialProfile.contactSub}
          </p>
          <footer className="quiet-footer">
            <span>
              © {new Date().getFullYear()} {editorialProfile.name}
            </span>
            <div className="quiet-footer-links">
              <a href={editorialProfile.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a href={editorialProfile.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
              <a href={editorialProfile.resumeUrl} target="_blank" rel="noopener noreferrer">
                Résumé
              </a>
              <span>
                {editorialProfile.phoneDisplay} · {editorialProfile.timezone}
              </span>
            </div>
          </footer>
        </section>
      </div>
    </div>
  )
}