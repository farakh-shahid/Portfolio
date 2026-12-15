"use client";

import { Download, Mail, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useApp } from "@final/components/Providers";
import { LinkedInIcon } from "@final/components/ui/Icons";
import CaseStudy from "@final/components/CaseStudy";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";
import { compliance, education, experience, profile, projects, resumeSkills } from "@final/lib/content";

type Shown = { kind: "case"; slug: string } | { kind: "resume" } | null;

/** Full-screen "page" transitions for case studies (URL: /work/<slug>/) and the resume (#resume-full). */
export default function Overlays() {
  const { overlay, closeOverlay, lockScroll, openCase } = useApp();
  const [shown, setShown] = useState<Shown>(null);
  const panel = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  // Mount/unmount with an exit animation.
  useEffect(() => {
    if (overlay) {
      if (!shown) lastFocus.current = document.activeElement as HTMLElement;
      setShown(overlay);
      lockScroll(true);
      return;
    }
    if (!shown) return;
    const done = () => { setShown(null); lockScroll(false); lastFocus.current?.focus?.(); };
    if (prefersReducedMotion() || !panel.current) return done();
    gsap.timeline({ onComplete: done })
      .to(panel.current, { yPercent: 100, duration: 0.6, ease: "power3.in" })
      .to(backdrop.current, { opacity: 0, duration: 0.3 }, "-=0.25");
  }, [overlay]); // eslint-disable-line react-hooks/exhaustive-deps

  // Entrance (and content swap) animation.
  useEffect(() => {
    if (!shown || !panel.current) return;
    scroller.current?.scrollTo({ top: 0 });
    panel.current.focus();
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(backdrop.current, { opacity: 0 }, { opacity: 1, duration: 0.4 });
      gsap.fromTo(panel.current, { yPercent: 100 }, { yPercent: 0, duration: 0.9, ease: "expo.out" });
      gsap.from(".ov-in", { y: 40, opacity: 0, duration: 1, stagger: 0.06, delay: 0.25, ease: "expo.out" });
    });
    return () => ctx.revert();
  }, [shown && (shown.kind === "case" ? shown.slug : "resume")]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!shown) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeOverlay();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shown, closeOverlay]);

  if (!shown) return null;
  const label = shown.kind === "resume" ? "Resume" : projects.find((p) => p.slug === shown.slug)?.title ?? "Case study";

  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label={label}>
      <div ref={backdrop} className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-sm" onClick={closeOverlay} />
      <div ref={panel} tabIndex={-1} className="absolute inset-x-0 bottom-0 top-3 overflow-hidden rounded-t-[32px] border-t border-fg/10 bg-bg outline-none sm:top-6">
        <div className="absolute right-4 top-4 z-10 flex gap-2 sm:right-6 sm:top-6">
          {shown.kind === "resume" ? (
            <a href={profile.resumePdf} download className="flex items-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-bg"><Download className="h-4 w-4" /> <span className="hidden sm:inline">Download PDF</span></a>
          ) : null}
          <button type="button" onClick={closeOverlay} aria-label="Close" className="glass grid h-11 w-11 place-items-center rounded-full transition-transform hover:rotate-90"><X className="h-5 w-5" /></button>
        </div>
        <div ref={scroller} data-lenis-prevent className="h-full overflow-y-auto overscroll-contain">
          {shown.kind === "case" ? <CaseStudy slug={shown.slug} mode="overlay" onNav={openCase} onClose={closeOverlay} /> : <ResumeDoc />}
        </div>
      </div>
    </div>
  );
}

function ResumeDoc() {
  return (
    <div className="container-x max-w-[980px] pb-24 pt-24 sm:pt-28">
      <header className="ov-in border-b hairline pb-10">
        <h1 className="text-[clamp(40px,6vw,72px)] font-semibold leading-none tracking-[-0.05em]">{profile.name}</h1>
        <p className="mt-4 text-lg text-muted">Technical Lead · Senior Full-Stack Engineer · Backend &amp; Cloud Architecture</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <a href={`mailto:${profile.email}`} className="flex items-center gap-2 text-ink hover:text-accent"><Mail className="h-4 w-4" />{profile.email}</a>
          <a href={profile.linkedin} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-ink hover:text-accent"><LinkedInIcon className="h-4 w-4" />linkedin.com/in/farrukh-dev</a>
        </div>
      </header>

      <section className="ov-in mt-10">
        <h2 className="eyebrow">Summary</h2>
        <p className="mt-4 leading-relaxed text-ink/90">
          {profile.summary} Strong expertise in TypeScript, JavaScript, Python, React, Next.js, Node.js, NestJS, FastAPI, Django, PostgreSQL, Redis, AWS and Azure. Experienced in system design, event-driven and serverless architectures, microservices, high-volume data processing, IoT platforms, database optimisation and LLM/RAG-powered applications, with security practices aligned to {compliance.join(", ")}.
        </p>
      </section>

      <section className="ov-in mt-12">
        <h2 className="eyebrow">Work experience</h2>
        <div className="mt-6 space-y-10">
          {experience.map((r) => (
            <div key={r.company}>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="text-xl font-semibold tracking-[-0.02em]">{r.title}</h3>
                <span className="font-mono text-xs text-muted">{r.period}</span>
              </div>
              <p className="text-muted">{r.company}, {r.location}{r.team ? ` · ${r.team}` : ""}</p>
              <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-accent">
                {[...r.leadership, ...r.architecture, ...r.impact].map((b) => <li key={b} className="leading-relaxed text-ink/85">{b}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="ov-in mt-12">
        <h2 className="eyebrow">Skills</h2>
        <dl className="mt-6 space-y-4">
          {resumeSkills.map((s) => (
            <div key={s.group} className="grid gap-1 sm:grid-cols-[190px_1fr] sm:gap-6">
              <dt className="font-semibold">{s.group}</dt>
              <dd className="leading-relaxed text-muted">{s.items}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="ov-in mt-12">
        <h2 className="eyebrow">Education</h2>
        <p className="mt-4 font-semibold">{education.degree}</p>
      </section>
    </div>
  );
}
