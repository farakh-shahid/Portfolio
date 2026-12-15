"use client";

import { Check, Copy, FileText, Mail } from "lucide-react";
import { useRef, useState } from "react";
import { useApp } from "@final/components/Providers";
import { T } from "@final/components/CaseStudy";
import { useReveal } from "@final/lib/useReveal";
import { profile, tldr } from "@final/lib/content";
import { clean, keep } from "@final/lib/sample";

/** The fast path for hiring managers who won't scroll: the facts on one card, copyable as plain text. */
export default function Tldr() {
  const { openResume } = useApp();
  const root = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
  const rows = keep(tldr, (r) => r.v);
  useReveal(root);

  const copy = async () => {
    const text = [`${profile.name} — Technical Lead · Senior Full-Stack & AI Engineer`, ...rows.map((r) => `${r.k}: ${clean(r.v)}`), `Email: ${profile.email}`, `LinkedIn: ${profile.linkedin}`].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch { /* clipboard blocked — the text is still on the page */ }
  };

  return (
    <section ref={root} aria-labelledby="tldr-title" className="relative py-16 sm:py-20">
      <div className="container-x">
        <div data-reveal className="glass relative overflow-hidden rounded-[32px] p-7 sm:p-10">
          <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent/15 blur-[80px]" aria-hidden="true" />
          <div className="relative flex flex-wrap items-start justify-between gap-6">
            <div>
              <p className="eyebrow">TL;DR for hiring managers</p>
              <h2 id="tldr-title" className="mt-3 text-[clamp(24px,2.6vw,34px)] font-semibold tracking-[-0.03em]">The 20-second version.</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={copy} className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-accent" aria-live="polite">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? "Copied" : "Copy as text"}
              </button>
              <button type="button" onClick={openResume} className="flex items-center gap-2 rounded-full border border-fg/15 px-4 py-2.5 text-sm font-semibold hover:border-accent"><FileText className="h-4 w-4" />Resume</button>
              <a href={`mailto:${profile.email}`} className="flex items-center gap-2 rounded-full border border-fg/15 px-4 py-2.5 text-sm font-semibold hover:border-accent"><Mail className="h-4 w-4" />Email</a>
            </div>
          </div>
          <dl className="relative mt-8 grid gap-x-10 gap-y-5 border-t hairline pt-7 sm:grid-cols-2 lg:grid-cols-3">
            {rows.map((r) => (
              <div key={r.k}>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-dim">{r.k}</dt>
                <dd className="mt-1.5 leading-relaxed text-ink/90"><T s={r.v} /></dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
