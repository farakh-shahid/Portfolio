"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import Counter from "@final/components/ui/Counter";
import SectionHeading from "@final/components/ui/SectionHeading";
import { gsap, SplitText, prefersReducedMotion } from "@final/lib/gsap";
import { useReveal } from "@final/lib/useReveal";
import { aboutTimeline, philosophy, stats } from "@final/lib/content";

const STORY =
  "I'm a Technical Lead and Senior Full-Stack Engineer who designs, builds and scales production systems — cloud-native platforms on AWS and Azure, event-driven IoT pipelines handling millions of messages a day, and LLM and RAG applications that enterprises rely on. I lead cross-functional teams, own the architectural decisions, and stay hands-on from API design to production delivery.";

export default function About() {
  const root = useRef<HTMLElement>(null);
  const story = useRef<HTMLParagraphElement>(null);
  useReveal(root);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // Apple-style: words light up as you scroll through the paragraph.
      if (story.current) {
        const split = SplitText.create(story.current, { type: "words" });
        gsap.fromTo(split.words, { opacity: 0.14 }, {
          opacity: 1, stagger: 0.05, ease: "none",
          scrollTrigger: { trigger: story.current, start: "top 80%", end: "bottom 45%", scrub: true },
        });
      }
      // Career track draws itself.
      gsap.fromTo(".track-fill", { scaleX: 0 }, {
        scaleX: 1, ease: "none",
        scrollTrigger: { trigger: ".track", start: "top 85%", end: "top 40%", scrub: true },
      });
      gsap.from(".track-node", {
        scale: 0, opacity: 0, stagger: 0.15, duration: 0.6, ease: "back.out(2)",
        scrollTrigger: { trigger: ".track", start: "top 80%", once: true },
      });
    },
    { scope: root },
  );

  return (
    <section id="about" ref={root} className="relative py-[clamp(88px,10vw,140px)]">
      <div className="container-x">
        <SectionHeading
          index="01"
          label="About me"
          title={<>Seven years of turning hard problems into <span className="serif-accent font-normal text-accent">systems that scale.</span></>}
        />

        <p ref={story} className="mt-16 max-w-5xl text-[clamp(22px,2.6vw,38px)] font-medium leading-[1.3] tracking-[-0.02em] text-ink [text-wrap:pretty]">
          {STORY}
        </p>

        <div className="mt-24 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border hairline bg-fg/[0.08] lg:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} data-reveal className="bg-bg px-6 py-10 transition-colors duration-500 hover:bg-bg-2 lg:px-10">
              <div className="font-mono text-[clamp(40px,5.6vw,80px)] font-medium leading-none tracking-[-0.05em] text-ink">
                <Counter stat={s} />
              </div>
              <p className="mt-4 max-w-[26ch] text-sm leading-relaxed text-muted">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="mt-28 grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="eyebrow mb-4">Engineering philosophy</p>
            <h3 className="text-[clamp(28px,3vw,44px)] font-semibold leading-[1.08] tracking-[-0.035em]">
              How I make <span className="serif-accent font-normal">decisions</span> that last.
            </h3>
            <p className="mt-5 max-w-md text-muted">
              Across renewable energy, IoT, SaaS, healthcare, travel and e-commerce, the same principles keep paying off.
            </p>
          </div>
          <ol className="divide-y divide-fg/[0.08] border-y hairline">
            {philosophy.map((p, i) => (
              <li key={p.title} data-reveal className="group grid grid-cols-[48px_1fr] gap-4 py-8 transition-colors">
                <span className="font-mono text-sm text-accent">0{i + 1}</span>
                <div>
                  <h4 className="text-xl font-semibold tracking-[-0.02em] transition-transform duration-500 group-hover:translate-x-2">{p.title}</h4>
                  <p className="mt-2 max-w-xl leading-relaxed text-muted">{p.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="track mt-28">
          <p className="eyebrow mb-10">The journey so far</p>
          <div className="relative">
            <div className="absolute left-0 right-0 top-[7px] hidden h-px bg-fg/10 md:block" />
            <div className="track-fill absolute left-0 right-0 top-[7px] hidden h-px origin-left md:block bg-gradient-to-r from-accent via-accent-2 to-warm" />
            <ol className="relative grid grid-cols-2 gap-y-10 md:grid-cols-4">
              {aboutTimeline.map((t, i) => (
                <li key={t.year} className="pr-4">
                  <span className={`track-node block h-[15px] w-[15px] rounded-full border-2 ${i === aboutTimeline.length - 1 ? "border-warm bg-warm shadow-[0_0_20px_rgb(var(--glow-warm)/0.7)]" : "border-accent bg-bg"}`} />
                  <p className="mt-6 font-mono text-sm text-dim">{t.year}</p>
                  <p className="mt-2 text-lg font-semibold tracking-[-0.02em]">{t.label}</p>
                  <p className="text-sm text-muted">{t.org}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
