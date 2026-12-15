"use client";

import { ArrowLeftRight, Check, Copy, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { StatusBadge } from "@final/components/sections/ArchDiagram";
import { SampleTag, T } from "@final/components/ui/Sample";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";
import { clean, isSample, keep, visible, tagLabel } from "@final/lib/sample";
import type { Artefact, Project } from "@final/lib/content";

/** AI case studies: the hard numbers, then sanitised design artefacts in tabs. */
export default function AiEvidence({ ev }: { ev: NonNullable<Project["aiEvidence"]> }) {
  const metrics = keep(ev.metrics, (m) => m.value);
  const artefacts = keep(ev.artefacts, (a) => a.caption);
  const [tab, setTab] = useState(artefacts[0]?.id ?? "");
  const art = artefacts.find((a) => a.id === tab);

  return (
    <div>
      {metrics.length ? (
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border hairline bg-fg/[0.08] sm:grid-cols-3">
          {metrics.map((m) => (
            <div key={m.label} className="min-w-0 bg-bg-2 p-5 sm:p-6">
              <p className="flex flex-wrap items-center gap-2 break-words font-mono text-[10.5px] text-dim">{m.label.toUpperCase()}{m.state ? <StatusBadge state={m.state} /> : null}</p>
              <p className="mt-3 text-[clamp(20px,2.2vw,30px)] font-semibold tracking-[-0.03em] text-accent">
                {clean(m.value)}{isSample(m.value) ? <SampleTag label={tagLabel(m.value)} /> : null}
              </p>
              {m.note && visible(m.note) ? <p className="mt-1 text-xs leading-relaxed text-muted"><T s={m.note} /></p> : null}
            </div>
          ))}
        </div>
      ) : null}

      {artefacts.length ? (
        <div className="mt-8">
          <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Design artefacts">
            {artefacts.map((a) => (
              <button
                key={a.id}
                type="button"
                role="tab"
                aria-selected={a.id === tab}
                onClick={() => setTab(a.id)}
                className={`shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-all duration-300 ${a.id === tab ? "border-accent bg-accent text-bg" : "border-fg/10 text-muted hover:border-fg/30 hover:text-ink"}`}
              >
                {a.tab}
              </button>
            ))}
          </div>
          {art ? (
            <div key={art.id} role="tabpanel" className="arch-panel glass mt-4 overflow-hidden rounded-3xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b hairline px-6 py-4">
                <p className="flex flex-wrap items-center gap-2 font-semibold">{art.title}<StatusBadge state={art.state} /></p>
                {art.kind === "code" ? <CopyBtn text={art.code} /> : null}
              </div>
              <div className="p-6">
                {art.kind === "code" ? <Code code={art.code} /> : art.kind === "sequence" ? <Sequence a={art} /> : <Boundary a={art} />}
              </div>
              <p className="border-t hairline px-6 py-4 text-sm leading-relaxed text-muted"><T s={art.caption} /></p>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function CopyBtn({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1600);
        } catch {
          /* clipboard may be blocked */
        }
      }}
      className="flex items-center gap-1.5 rounded-full border border-fg/10 px-3 py-1.5 font-mono text-[11px] text-muted hover:text-ink"
    >
      {done ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
      {done ? "Copied" : "Copy"}
    </button>
  );
}

/** Tiny JSON highlighter: keys, strings, booleans/numbers. */
function Code({ code }: { code: string }) {
  const out: ReactNode[] = [];
  const re = /("(?:[^"\\]|\\.)*")(\s*:)?|\b(true|false|null)\b|(-?\d+(?:\.\d+)?)/g;
  let last = 0, m: RegExpExecArray | null, k = 0;
  while ((m = re.exec(code))) {
    if (m.index > last) out.push(code.slice(last, m.index));
    if (m[1] && m[2]) out.push(<span key={k++} className="text-accent-2">{m[1]}</span>, m[2]);
    else if (m[1]) out.push(<span key={k++} className="text-accent">{m[1]}</span>);
    else out.push(<span key={k++} className="text-warm">{m[0]}</span>);
    last = re.lastIndex;
  }
  out.push(code.slice(last));
  return (
    <pre className="max-h-[440px] overflow-auto rounded-2xl bg-bg/70 p-5 font-mono text-[12.5px] leading-relaxed text-ink/85" data-lenis-prevent>
      <code>{out}</code>
    </pre>
  );
}

/** Sequence diagram: lanes as columns, messages as arrows drawn in order. */
function Sequence({ a }: { a: Extract<Artefact, { kind: "sequence" }> }) {
  const root = useRef<HTMLDivElement>(null);
  const cols = a.lanes.length;
  const ROW = 46;

  useEffect(() => {
    if (!root.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".seq-step", { opacity: 0 }, { opacity: 1, duration: 0.35, stagger: 0.18, ease: "power2.out" });
      gsap.fromTo(".seq-line", { scaleX: 0 }, { scaleX: 1, duration: 0.45, stagger: 0.18, ease: "power2.out" });
    }, root);
    return () => ctx.revert();
  }, [a.id]);

  const pct = (i: number) => ((i + 0.5) / cols) * 100;

  return (
    <div className="overflow-x-auto" data-lenis-prevent>
      <div ref={root} className="relative min-w-[640px]" style={{ height: 56 + a.steps.length * ROW + 16 }}>
        {a.lanes.map((l, i) => (
          <div key={l} className="absolute top-0 bottom-0 -translate-x-1/2" style={{ left: `${pct(i)}%` }}>
            <span className="relative z-10 block whitespace-nowrap rounded-full border hairline bg-panel px-3 py-1.5 text-center text-xs font-semibold">{l}</span>
            <span className="absolute bottom-0 left-1/2 top-9 w-px border-l border-dashed border-fg/15" />
          </div>
        ))}
        {a.steps.map((s, i) => {
          const l = Math.min(pct(s.from), pct(s.to)), r = Math.max(pct(s.from), pct(s.to));
          const rtl = s.to < s.from;
          const tone = s.tone === "approval" ? "var(--warm)" : s.tone === "audit" ? "var(--accent-2)" : s.tone === "deny" ? "var(--danger)" : "var(--accent)";
          return (
            <div key={i} className="seq-step absolute" style={{ top: 56 + i * ROW, left: `${l}%`, width: `${r - l}%` }}>
              <p className="mb-1 truncate px-2 text-center text-[11.5px] text-ink/85" style={s.tone ? { color: tone } : undefined}>
                <span className="mr-1 font-mono text-[10px] text-dim">{String(i + 1).padStart(2, "0")}</span>{s.label}
              </p>
              <div className="seq-line relative h-px" style={{ background: tone, transformOrigin: rtl ? "right" : "left" }}>
                <span className="absolute -top-[4px] h-0 w-0 border-y-[4.5px] border-y-transparent" style={rtl ? { left: -1, borderRight: `7px solid ${tone}` } : { right: -1, borderLeft: `7px solid ${tone}` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Three-zone trust boundary: inside → gate → outside. */
function Boundary({ a }: { a: Extract<Artefact, { kind: "boundary" }> }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!root.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(".bz", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.12, ease: "power3.out" });
      gsap.fromTo(".bz-item", { opacity: 0, x: -8 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.04, delay: 0.25 });
    }, root);
    return () => ctx.revert();
  }, [a.id]);

  return (
    <div ref={root} className="grid items-stretch gap-3 md:grid-cols-[1fr_auto_1.1fr_auto_1fr]">
      <Zone title={a.inside.title} items={a.inside.items} className="border-accent/40 bg-accent/[0.05]" dot="bg-accent" />
      <Arrow />
      <div className="bz relative rounded-2xl border-2 border-warm/60 bg-warm/[0.06] p-5">
        <p className="flex items-center gap-2 font-mono text-[11px] text-warm"><ShieldCheck className="h-4 w-4" /> {a.gate.title.toUpperCase()}</p>
        <ul className="mt-3 space-y-2">
          {a.gate.items.map((it) => (
            <li key={it} className="bz-item flex items-center gap-2 text-sm text-ink/90"><Check className="h-3.5 w-3.5 shrink-0 text-warm" />{it}</li>
          ))}
        </ul>
      </div>
      <Arrow />
      <Zone title={a.outside.title} items={a.outside.items} className="border-dashed border-fg/20" dot="bg-fg/40" />
    </div>
  );
}

function Zone({ title, items, className, dot }: { title: string; items: string[]; className: string; dot: string }) {
  return (
    <div className={`bz rounded-2xl border p-5 ${className}`}>
      <p className="font-mono text-[11px] text-dim">{title.toUpperCase()}</p>
      <ul className="mt-3 space-y-2">
        {items.map((it) => (
          <li key={it} className="bz-item flex items-center gap-2 text-sm text-ink/85"><span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />{it}</li>
        ))}
      </ul>
    </div>
  );
}

function Arrow() {
  return (
    <div className="bz flex items-center justify-center text-dim" aria-hidden="true">
      <ArrowLeftRight className="h-5 w-5 rotate-90 md:rotate-0" />
    </div>
  );
}
