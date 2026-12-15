"use client";

import { Download, Eye, GraduationCap, ShieldCheck } from "lucide-react";
import { useRef } from "react";
import { useApp } from "@final/components/Providers";
import Magnetic from "@final/components/ui/Magnetic";
import SectionHeading from "@final/components/ui/SectionHeading";
import { gsap } from "@final/lib/gsap";
import { useReveal } from "@final/lib/useReveal";
import { compliance, education, experience, profile, resumeSkills } from "@final/lib/content";

export default function Resume() {
  const { openResume } = useApp();
  const root = useRef<HTMLElement>(null);
  const card = useRef<HTMLButtonElement>(null);
  useReveal(root);

  // 3D tilt on the resume preview.
  const tilt = (e: React.PointerEvent) => {
    if (!card.current || e.pointerType !== "mouse") return;
    const r = card.current.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card.current, { rotateY: x * 14, rotateX: -y * 14, duration: 0.6, ease: "power3.out" });
  };
  const reset = () => card.current && gsap.to(card.current, { rotateY: -8, rotateX: 4, duration: 0.9, ease: "elastic.out(1,0.5)" });

  return (
    <section id="resume" ref={root} className="relative overflow-hidden border-t hairline py-[clamp(88px,10vw,140px)]">
      <div className="pointer-events-none absolute left-[-10%] top-1/3 h-[40vw] w-[40vw] rounded-full bg-accent/10 blur-[120px]" aria-hidden="true" />
      <div className="container-x relative">
        <SectionHeading
          index="08"
          label="Resume / CV"
          title={<>The whole story, <span className="serif-accent font-normal">on one page.</span></>}
          intro="Download the PDF or read the full resume right here — no sign-up, no detours."
        />

        <div className="mt-16 grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div data-reveal="scale" className="[perspective:1400px]">
            <button
              ref={card}
              type="button"
              onClick={openResume}
              onPointerMove={tilt}
              onPointerLeave={reset}
              data-cursor="Read"
              aria-label="Open the full resume"
              className="relative block w-full overflow-hidden rounded-2xl border border-fg/10 bg-white shadow-[var(--preview-shadow)] [transform:rotateY(-8deg)_rotateX(4deg)] [transform-style:preserve-3d]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={profile.resumePreview} alt="First page of Muhammad Farrukh's resume" className="block w-full" width={911} height={1287} loading="lazy" />
              <span className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-[#ffffff00] to-[#ffffff40]" />
              <span className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-2 bg-gradient-to-t from-bg via-bg/80 to-transparent pb-6 pt-24 text-sm font-semibold text-ink">
                <Eye className="h-4 w-4" /> View full resume
              </span>
            </button>
          </div>

          <div>
            <div data-reveal className="flex flex-wrap gap-3">
              <Magnetic>
                <a href={profile.resumePdf} download className="flex items-center gap-2 rounded-full glow-accent bg-accent px-6 py-3.5 text-[15px] font-semibold text-bg">
                  <Download className="h-4 w-4" /> Download PDF
                </a>
              </Magnetic>
              <Magnetic>
                <button type="button" onClick={openResume} className="glass flex items-center gap-2 rounded-full px-6 py-3.5 text-[15px] font-semibold">
                  <Eye className="h-4 w-4" /> View full resume
                </button>
              </Magnetic>
            </div>

            <p data-reveal className="mt-10 text-lg leading-relaxed text-ink/90">{profile.summary}</p>

            <div data-reveal className="mt-10">
              <p className="eyebrow mb-4">Experience summary</p>
              <ul className="divide-y divide-fg/[0.08] border-y hairline">
                {experience.map((r) => (
                  <li key={r.company} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-4">
                    <span className="font-semibold">{r.title.replace(" (Senior Software Engineer)", "")} <span className="font-normal text-muted">· {r.company}</span></span>
                    <span className="font-mono text-xs text-dim">{r.period}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div data-reveal className="mt-10">
              <p className="eyebrow mb-4">Skills & technical expertise</p>
              <dl className="space-y-4">
                {resumeSkills.map((s) => (
                  <div key={s.group} className="grid gap-1 sm:grid-cols-[170px_1fr] sm:gap-4">
                    <dt className="text-sm font-semibold text-ink">{s.group}</dt>
                    <dd className="text-sm leading-relaxed text-muted">{s.items}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div data-reveal className="mt-10 grid gap-4 sm:grid-cols-2">
              <div className="glass rounded-2xl p-5">
                <p className="flex items-center gap-2 font-mono text-[11px] text-accent"><GraduationCap className="h-4 w-4" /> EDUCATION</p>
                <p className="mt-3 font-semibold">{education.degree}</p>
              </div>
              <div className="glass rounded-2xl p-5">
                <p className="flex items-center gap-2 font-mono text-[11px] text-accent"><ShieldCheck className="h-4 w-4" /> SECURITY & COMPLIANCE</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{compliance.join(" · ")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
