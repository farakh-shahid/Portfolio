'use client'

import Link from 'next/link'
import { useRef, useState } from 'react'
import {
  editorialCapabilities,
  editorialCaseStudies,
  editorialExperience,
  editorialProcess,
  editorialProfile,
  editorialProjects,
  editorialStack,
  editorialStats,
} from '@/data/editorial-portfolio'
import { useClassicEffects } from '@/components/classic/use-classic-effects'

const SKILL_TABS = {
  Architecture: [
    'Distributed systems',
    'Event-driven design',
    'IoT platforms',
    'System design',
    'API design',
  ],
  'Full-stack': ['TypeScript', 'React', 'Next.js', 'Node.js', 'NestJS', 'PostgreSQL'],
  Cloud: ['AWS IoT Core', 'Lambda', 'SQS / SNS', 'EventBridge', 'Azure', 'Docker'],
  AI: ['RAG', 'pgvector', 'LLM workflows', 'Azure AI Foundry', 'Embeddings'],
  Leadership: ['Team of 10', 'Mentoring', 'Architecture reviews', 'Delivery', 'Standards'],
} as const

type SkillKey = keyof typeof SKILL_TABS

const STORY_WORDS = ['Seven', 'years', 'turning', 'tangled', 'requirements']
const FEATURED = editorialProjects[0]

export function ClassicPortfolio() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [skillTab, setSkillTab] = useState<SkillKey>('Architecture')
  useClassicEffects(rootRef)

  return (
    <div className="classic-root" id="top" ref={rootRef}>
      <div className="aurora" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="progress" id="progress" />

      <nav className="nav" id="nav">
        <div className="nav-inner glass">
          <a href="#top" className="monogram">
            {editorialProfile.brand.replace('.', '')}
            <span>.</span>
          </a>
          <div className="nav-links">
            <a href="#story" className="hide-sm">
              Story
            </a>
            <a href="#build" className="hide-sm">
              Build
            </a>
            <a href="#experience" className="hide-sm">
              Experience
            </a>
            <a href="#projects" className="hide-sm">
              Work
            </a>
            <Link href="/" className="hide-sm">
              Main site
            </Link>
            <a href="#contact" className="nav-cta">
              Contact
            </a>
          </div>
        </div>
      </nav>

      <header className="hero">
        <div className="wrap">
          <div className="hero-pill glass" data-gsap="hero">
            Technical Lead · Cloud, IoT &amp; Full-Stack
          </div>
          <h1 id="heroName">
            <span className="gsap-hero-line">
              <span data-gsap-hero-word>Elegant systems.</span>
            </span>
            <span className="gsap-hero-line">
              <span className="dim" data-gsap-hero-word>
                Built to scale.
              </span>
            </span>
          </h1>
          <p className="hero-pitch" data-gsap="hero">
            Technical Lead with 7+ years shipping production cloud platforms across renewable energy,
            IoT, healthcare, and SaaS — currently leading 10 engineers on AWS IoT systems handling
            3–4 million telemetry messages a day.
          </p>
          <div className="hero-actions" data-gsap="hero">
            <a href="#experience" className="btn-dark">
              See experience
            </a>
            <a
              href={editorialProfile.resumeUrl}
              className="btn-glass glass"
              target="_blank"
              rel="noopener noreferrer"
            >
              Download CV
            </a>
          </div>
        </div>
      </header>

      {/* Story — pinned word fan */}
      <section id="story" className="classic-story" data-classic-story>
        <div className="wrap classic-story-inner">
          <span className="classic-eyebrow" data-gsap>
            The work
          </span>
          <h2 className="classic-story-heading">
            {STORY_WORDS.map((word, i) => (
              <span
                key={word}
                className={`classic-story-word${i >= 3 ? ' classic-story-word--accent' : ''}`}
                data-classic-story-word
              >
                {word}
              </span>
            ))}
          </h2>
          <p className="classic-story-body" data-classic-story-body>
            into cloud systems that stay quick under pressure — renewable energy, IoT, healthcare,
            and SaaS.
          </p>
          <p className="classic-story-body classic-story-muted" data-classic-story-body>
            Leading 10 engineers at Terrasmart. From the React on screen to the queues, caches,
            Lambdas, and RAG pipelines underneath.
          </p>
        </div>
      </section>

      {/* Numbers — pinned horizontal scrub */}
      <section className="classic-numbers" data-classic-numbers aria-label="By the numbers">
        <div className="wrap">
          <span className="classic-eyebrow" data-gsap>
            Proof
          </span>
          <h2 className="section-title" data-gsap>
            Numbers that hold up.
          </h2>
        </div>
        <div className="classic-numbers-viewport">
          <div className="classic-numbers-track" data-classic-numbers-track>
            {editorialStats.map((stat) => (
              <div className="classic-number-card glass" key={stat.label} data-gsap>
                <div className="classic-number-value">
                  {stat.value}
                  <span>{stat.suffix}</span>
                </div>
                <div className="classic-number-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* About bento */}
      <section id="about" className="wrap classic-pad">
        <div className="about">
          <a
            href={FEATURED.url}
            target="_blank"
            rel="noopener noreferrer"
            className="about-featured glass lift"
            data-gsap
          >
            <div className="about-featured-top">
              <span>Featured project</span>
              <strong>View →</strong>
            </div>
            <div className="about-visual">
              Terrasmart · AWS IoT Core · 30,000+ devices · 3–4M messages / day · 60%+ DB gain
            </div>
            <div>
              <h2>{FEATURED.title.join('')}</h2>
              <p>{FEATURED.description}</p>
            </div>
          </a>
          <div className="about-side">
            <div className="stat-card glass lift" data-gsap>
              <div className="num">7+</div>
              <div className="lbl">years building production software</div>
            </div>
            <div className="mini-card glass lift" data-gsap>
              <div className="k">Applied AI</div>
              <div className="t">RAG · Agents · Governance</div>
              <div className="d">Meeting intelligence and document pipelines</div>
            </div>
          </div>
          <div className="about-row">
            <div className="mini-card glass lift" data-gsap>
              <div className="k">Core stack</div>
              <div className="chip-row">
                {['TypeScript', 'Next.js', 'NestJS', 'Node.js', 'AWS', 'PostgreSQL'].map((tag) => (
                  <span className="chip" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="mini-card glass lift" data-gsap>
              <div className="k">Leadership</div>
              <div className="t">Leads a cross-functional team of 10 engineers</div>
            </div>
            <div className="mini-card glass lift" data-gsap>
              <div className="avail">
                <i /> Available
              </div>
              <div className="t">Open to Lead &amp; Staff roles · Remote</div>
            </div>
          </div>
        </div>
      </section>

      {/* What I build */}
      <section id="build" className="section">
        <div className="wrap">
          <span className="classic-eyebrow" data-gsap>
            Capabilities
          </span>
          <h2 className="section-title" data-gsap>
            What I build.
          </h2>
          <p className="section-sub" data-gsap>
            End to end, or wherever you need depth.
          </p>
          <div className="cap-grid">
            {editorialCapabilities.map((cap) => (
              <article className="cap-card glass lift" key={cap.id} data-gsap>
                <span className="cap-id">{cap.id}</span>
                <h3>{cap.title}</h3>
                <p>{cap.description}</p>
                <div className="cap-tags">{cap.tags}</div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Process — pinned */}
      <section id="process" className="classic-process" data-classic-process>
        <div className="wrap classic-process-inner">
          <span className="classic-eyebrow" data-gsap>
            How I work
          </span>
          <h2 className="section-title" data-gsap>
            Four phases today.
          </h2>
          <div className="process-grid">
            {editorialProcess.map((phase) => (
              <article className="process-card glass" key={phase.step} data-classic-phase>
                <span className="process-step">{phase.step}</span>
                <h3>{phase.title}</h3>
                <p>{phase.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Experience — pinned stack */}
      <section id="experience" className="classic-exp" data-classic-exp>
        <div className="wrap classic-exp-inner">
          <span className="classic-eyebrow">Career</span>
          <h2 className="section-title">Experience.</h2>
          <div className="classic-exp-stage">
            {editorialExperience.map((job) => (
              <article className="classic-exp-card glass" key={job.index} data-classic-exp-card>
                <div className="classic-exp-top">
                  <div>
                    <div className="xp-role">{job.role}</div>
                    <div className="xp-meta">
                      {job.company} · {job.location}
                    </div>
                  </div>
                  <div className="xp-date">{job.when}</div>
                </div>
                <p className="classic-exp-desc">{job.desc}</p>
                {job.leadership ? <p className="classic-exp-lead">{job.leadership}</p> : null}
                <ul className="classic-exp-bullets">
                  {job.bullets.map((bullet) => (
                    <li key={bullet.lead}>
                      <strong>{bullet.lead}</strong> {bullet.body}
                    </li>
                  ))}
                </ul>
                <div className="xp-impact">
                  {job.impact.map((item) => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
                <div className="chip-row classic-exp-tags">
                  {job.tags.map((tag) => (
                    <span className="chip" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Outcomes */}
      <section id="outcomes" className="section">
        <div className="wrap">
          <span className="classic-eyebrow" data-gsap>
            Outcomes
          </span>
          <h2 className="section-title" data-gsap>
            Case studies.
          </h2>
          <p className="section-sub" data-gsap>
            Where the architecture decisions show up in the numbers.
          </p>
          <div className="outcome-grid">
            {editorialCaseStudies.map((study) => (
              <article className="outcome-card glass lift" key={study.id} data-gsap>
                <span className="outcome-id">{study.id}</span>
                <h3>{study.title}</h3>
                <p className="outcome-result">{study.result}</p>
                <p className="outcome-problem">{study.problem}</p>
                <ul>
                  {study.outcomes.map((line) => (
                    <li key={line} dangerouslySetInnerHTML={{ __html: line }} />
                  ))}
                </ul>
                <div className="chip-row">
                  {study.chips.map((chip) => (
                    <span className="chip" key={chip}>
                      {chip}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Projects */}
      <section id="projects" className="section">
        <div className="wrap">
          <span className="classic-eyebrow" data-gsap>
            Selected work
          </span>
          <h2 className="section-title" data-gsap>
            Projects.
          </h2>
          <p className="section-sub" data-gsap>
            Platforms, IoT systems and AI pipelines — each with its architecture story.
          </p>
          <div className="work-grid">
            {editorialProjects.map((project) => (
              <a
                key={project.num}
                href={project.url}
                target="_blank"
                rel="noopener noreferrer"
                className="work-card glass lift"
                data-gsap
              >
                <div className="work-thumb">{project.num}</div>
                <div className="work-body">
                  <h3>{project.title.join('')}</h3>
                  <p>{project.description}</p>
                  <div className="work-stack">{project.stack.replace(/\n/g, ' · ')}</div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Stack */}
      <section id="skills" className="section">
        <div className="wrap">
          <span className="classic-eyebrow" data-gsap>
            Stack
          </span>
          <h2 className="section-title" data-gsap>
            Skills.
          </h2>
          <div className="skills-head" style={{ marginBottom: 28 }}>
            <div className="skill-tabs glass" data-gsap role="tablist" aria-label="Skill areas">
              {(Object.keys(SKILL_TABS) as SkillKey[]).map((label) => (
                <button
                  key={label}
                  type="button"
                  role="tab"
                  aria-selected={skillTab === label}
                  className={`skill-tab${skillTab === label ? ' is-active' : ''}`}
                  onClick={() => setSkillTab(label)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="skill-panel glass" data-gsap>
              {SKILL_TABS[skillTab].map((chip) => (
                <span className="skill-chip" key={chip}>
                  {chip}
                </span>
              ))}
            </div>
          </div>
          <div className="stack-groups">
            {editorialStack.map((group) => (
              <div className="stack-group glass" key={group.title} data-gsap>
                <h3>{group.title}</h3>
                <div className="chip-row">
                  {group.skills.map((skill) => (
                    <span
                      className={`chip${'highlight' in skill && skill.highlight ? ' chip--hot' : ''}`}
                      key={skill.name}
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="contact" className="contact">
        <div className="wrap">
          <div className="contact-panel glass" data-gsap>
            <div className="contact-copy">
              <h2>Let&apos;s talk.</h2>
              <p>
                Hiring for a Lead or Staff role? I build secure, scalable systems — and reply within
                two working days.
              </p>
              <div className="contact-links">
                <a href={`mailto:${editorialProfile.email}`}>{editorialProfile.email}</a>
                <a
                  href={editorialProfile.linkedin}
                  className="soft"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn ↗
                </a>
                <a
                  href={editorialProfile.github}
                  className="soft"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub ↗
                </a>
                <a
                  href={editorialProfile.resumeUrl}
                  className="soft"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Download resume ↗
                </a>
              </div>
            </div>
            <div className="contact-aside">
              <div className="contact-note">{editorialProfile.contactSub}</div>
              <div className="contact-note">
                {editorialProfile.phoneDisplay} · {editorialProfile.timezone}
              </div>
            </div>
          </div>
          <div className="footer">
            <span>
              © {new Date().getFullYear()} {editorialProfile.name}
            </span>
            <span>Aurora Glass · main-site scroll</span>
          </div>
        </div>
      </section>
    </div>
  )
}
