"use client";

import { useGSAP } from "@gsap/react";
import { useRef, type ReactNode } from "react";
import { gsap, SplitText, padMasks, prefersReducedMotion } from "@final/lib/gsap";

type Props = { index: string; label: string; title: ReactNode; intro?: ReactNode; align?: "left" | "center"; className?: string };

/** Section heading whose lines slide up from a mask as it enters the viewport. */
export default function SectionHeading({ index, label, title, intro, align = "left", className = "" }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const h = useRef<HTMLHeadingElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !h.current) return;
      SplitText.create(h.current, {
        type: "lines",
        mask: "lines",
        autoSplit: true,
        onSplit: (self) => {
          padMasks(self.masks);
          return gsap.from(self.lines, {
            yPercent: 110,
            duration: 1.2,
            stagger: 0.1,
            ease: "expo.out",
            scrollTrigger: { trigger: h.current, start: "top 85%", once: true },
          });
        },
      });
      gsap.from(".sh-meta", { opacity: 0, y: 16, duration: 0.9, stagger: 0.1, scrollTrigger: { trigger: root.current, start: "top 85%", once: true } });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`${align === "center" ? "mx-auto text-center" : ""} max-w-4xl ${className}`}>
      <div className={`sh-meta mb-6 flex items-center gap-3 ${align === "center" ? "justify-center" : ""}`}>
        <span className="font-mono text-xs text-dim">{index}</span>
        <span className="h-px w-10 bg-accent/60" />
        <span className="eyebrow">{label}</span>
      </div>
      <h2 ref={h} className="text-[clamp(36px,5.4vw,76px)] font-semibold leading-[1.02] tracking-[-0.04em] text-ink">
        {title}
      </h2>
      {intro ? <p className="sh-meta mt-6 max-w-2xl text-lg leading-relaxed text-muted [text-wrap:pretty]" style={align === "center" ? { marginInline: "auto" } : undefined}>{intro}</p> : null}
    </div>
  );
}
