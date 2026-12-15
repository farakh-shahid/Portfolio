"use client";

import { useGSAP } from "@gsap/react";
import { ArrowUpRight, Check, Copy, Mail } from "lucide-react";
import { useRef, useState } from "react";
import { useApp } from "@final/components/Providers";
import Magnetic from "@final/components/ui/Magnetic";
import { GitHubIcon, LinkedInIcon } from "@final/components/ui/Icons";
import { gsap, SplitText, padMasks, prefersReducedMotion } from "@final/lib/gsap";
import { navItems, profile } from "@final/lib/content";

export default function Contact() {
  const { scrollTo, openResume } = useApp();
  const root = useRef<HTMLElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !title.current) return;
      const split = SplitText.create(title.current, { type: "words,chars", mask: "words" });
      padMasks(split.masks);
      gsap.from(split.chars, {
        yPercent: 120, opacity: 0, stagger: 0.015, duration: 1.1, ease: "expo.out",
        scrollTrigger: { trigger: title.current, start: "top 80%", once: true },
      });
      gsap.from(".ct-in", { y: 30, opacity: 0, stagger: 0.08, duration: 1, scrollTrigger: { trigger: ".ct-in", start: "top 90%", once: true } });
      gsap.to(".ct-orb", { yPercent: -30, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    },
    { scope: root },
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard can be blocked; the address stays visible */
    }
  };

  return (
    <section id="contact" ref={root} className="noise relative overflow-hidden border-t hairline pt-[clamp(110px,16vw,200px)]">
      <div className="aurora" aria-hidden="true">
        <span className="ct-orb orb-1 left-[10%] top-[10%] h-[40vw] w-[40vw]" />
        <span className="ct-orb orb-2 right-[5%] top-[30%] h-[35vw] w-[35vw]" style={{ animationDelay: "-8s" }} />
      </div>

      <div className="container-x relative text-center">
        <p className="ct-in eyebrow">10 — Contact</p>
        <h2 ref={title} className="mx-auto mt-8 max-w-5xl text-[clamp(44px,8vw,128px)] font-semibold leading-[0.95] tracking-[-0.055em]">
          Let&apos;s build something <span className="serif-accent font-normal text-accent">meaningful</span> together.
        </h2>
        <p className="ct-in mx-auto mt-8 max-w-xl text-lg leading-relaxed text-muted">
          Scaling a platform, leading a team, or taking AI into production — I&apos;d like to hear what you&apos;re building.
        </p>
        {profile.availability ? <p className="ct-in mt-4 font-mono text-sm text-accent">{profile.availability}</p> : null}

        <div className="ct-in mt-12 flex flex-col items-center gap-4">
          <div className="rounded-full bg-gradient-to-r from-accent via-accent-2 to-accent p-px glow-accent">
            <Magnetic strength={0.2}>
              <a href={`mailto:${profile.email}`} data-cursor="Email" className="relative flex items-center gap-3 rounded-full bg-bg px-7 py-5 text-[clamp(16px,2vw,24px)] font-semibold tracking-[-0.02em] sm:px-10">
                <Mail className="h-5 w-5 text-accent" />
                {profile.email}
                <ArrowUpRight className="h-5 w-5" />
              </a>
            </Magnetic>
          </div>
          <button type="button" onClick={copy} className="flex items-center gap-2 font-mono text-xs text-muted transition-colors hover:text-ink" aria-live="polite">
            {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? "Copied to clipboard" : "Copy email address"}
          </button>
        </div>

        <div className="ct-in mt-12 flex flex-wrap items-center justify-center gap-3">
          <Magnetic>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="glass flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"><LinkedInIcon className="h-4 w-4" />LinkedIn</a>
          </Magnetic>
          {profile.github ? (
            <Magnetic>
              <a href={profile.github} target="_blank" rel="noreferrer" className="glass flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"><GitHubIcon className="h-4 w-4" />GitHub</a>
            </Magnetic>
          ) : null}
          <Magnetic>
            <button type="button" onClick={openResume} className="glass flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold">Resume</button>
          </Magnetic>
        </div>
      </div>

      <footer className="container-x relative mt-[clamp(110px,14vw,180px)] border-t hairline py-10">
        <div className="flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <p className="font-semibold">{profile.name}</p>
            <p className="text-sm text-muted">Technical Lead · Senior Full-Stack & AI Engineer</p>
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {navItems.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={(e) => { e.preventDefault(); scrollTo(n.id); }} className="transition-colors hover:text-ink">{n.label}</a>
            ))}
          </nav>
        </div>
      </footer>
    </section>
  );
}
