"use client";

import { useGSAP } from "@gsap/react";
import { useRef } from "react";
import CaseStudy from "@final/components/CaseStudy";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";

/** Standalone case-study page: same content and entrance motion as the overlay. */
export default function CaseStudyPage({ slug }: { slug: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from(".ov-in", { y: 40, opacity: 0, duration: 1, stagger: 0.06, delay: 0.15, ease: "expo.out" });
    },
    { scope: root },
  );
  return <div ref={root}><CaseStudy slug={slug} mode="page" /></div>;
}
