"use client";

import { useRef, useState } from "react";
import SectionHeading from "@final/components/ui/SectionHeading";
import ArchDiagram from "@final/components/sections/ArchDiagram";
import { useReveal } from "@final/lib/useReveal";
import { architectures } from "@final/lib/content";

export default function Architecture() {
  const root = useRef<HTMLElement>(null);
  const [sysId, setSysId] = useState(architectures[0].id);
  const sys = architectures.find((s) => s.id === sysId)!;
  useReveal(root);

  return (
    <section id="architecture" ref={root} className="relative overflow-hidden border-t hairline bg-bg-2 py-[clamp(88px,10vw,140px)]">
      <div className="grid-bg absolute inset-0 opacity-60" aria-hidden="true" />
      <div className="container-x relative">
        <SectionHeading
          index="06"
          label="Engineering & AI architecture"
          title={<>How the systems <span className="serif-accent font-normal text-accent">actually work.</span></>}
          intro="Interactive diagrams of architectures I've designed and built — switch systems, then select any component to see the decision behind it. Status badges show what is built and what is designed."
        />

        <div data-reveal className="mt-14 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Architectures">
          {architectures.map((a) => (
            <button
              key={a.id}
              role="tab"
              type="button"
              aria-selected={a.id === sysId}
              onClick={() => setSysId(a.id)}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-sm font-medium transition-all duration-300 ${a.id === sysId ? "border-accent bg-accent text-bg" : "border-fg/10 text-muted hover:border-fg/30 hover:text-ink"}`}
            >
              {a.tab}
            </button>
          ))}
        </div>

        <div data-reveal className="mt-8">
          <ArchDiagram key={sys.id} sys={sys} />
        </div>
      </div>
    </section>
  );
}
