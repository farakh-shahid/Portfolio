"use client";

import { useRef } from "react";
import SectionHeading from "@final/components/ui/SectionHeading";
import { T } from "@final/components/ui/Sample";
import LeadershipEvidence from "@final/components/sections/LeadershipEvidence";
import { useReveal } from "@final/lib/useReveal";
import { leadership } from "@final/lib/content";
import { visible } from "@final/lib/sample";

/** "How I lead" — short write-ups of real practices, each with a concrete example. */
export default function Leadership() {
  const root = useRef<HTMLElement>(null);
  useReveal(root);
  return (
    <section id="leadership" ref={root} className="relative border-t hairline py-[clamp(88px,10vw,140px)]">
      <div className="container-x grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            index="05"
            label="How I lead"
            title={<>Leadership, <span className="serif-accent font-normal">in practice.</span></>}
            intro="Not adjectives — the standards, contracts and routines I actually run with teams."
          />
        </div>
        <ol className="divide-y divide-fg/[0.08] border-y hairline">
          {leadership.map((l, i) => (
            <li key={l.title} data-reveal className="grid grid-cols-[44px_1fr] gap-4 py-8">
              <span className="font-mono text-sm text-accent">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className="text-xl font-semibold tracking-[-0.02em]">{l.title}</h3>
                  <span className="font-mono text-[11px] text-dim">{l.where}</span>
                </div>
                <p className="mt-2 max-w-2xl leading-relaxed text-muted">{l.body}</p>
                {visible(l.example) ? (
                  <p className="mt-4 max-w-2xl rounded-2xl border-l-2 border-accent bg-fg/[0.03] px-4 py-3 text-[15px] leading-relaxed text-ink/85">
                    <span className="font-mono text-[10px] text-accent">IN PRACTICE · </span><T s={l.example!} />
                  </p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="container-x">
        <LeadershipEvidence />
      </div>
    </section>
  );
}
