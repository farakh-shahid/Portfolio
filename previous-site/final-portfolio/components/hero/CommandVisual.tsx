"use client";

import { useEffect, useRef, useState } from "react";
import { adrs, leadershipEvidence } from "@final/lib/content";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";

/**
 * Hero visual: "Engineering command center". A compact leadership dashboard built only from real
 * numbers: fleet size, throughput, improvements, team shape, AI platform status and a feed of
 * decisions. Tiles count up on entry; the decision feed rotates.
 */
function Count({ to, suffix = "", decimals = 0 }: { to: number; suffix?: string; decimals?: number }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const n = el.current;
    if (!n) return;
    const fmt = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: decimals, minimumFractionDigits: decimals }) + suffix;
    if (prefersReducedMotion()) { n.textContent = fmt(to); return; }
    const o = { v: 0 };
    const t = gsap.to(o, { v: to, duration: 1.6, ease: "power3.out", onUpdate: () => (n.textContent = fmt(o.v)) });
    return () => { t.kill(); };
  }, [to, suffix, decimals]);
  return <span ref={el}>0{suffix}</span>;
}

const AI_STATUS = [
  { k: "In-app agent", s: "built" },
  { k: "Shared AI Core", s: "designed" },
  { k: "Human approvals", s: "built" },
  { k: "MCP · A2A", s: "designed" },
];

export default function CommandVisual() {
  const [feed, setFeed] = useState(0);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const t = setInterval(() => setFeed((f) => (f + 1) % adrs.length), 2800);
    return () => clearInterval(t);
  }, []);
  const groups = leadershipEvidence.team.groups;

  return (
    <div className="absolute inset-0 overflow-hidden px-4 pb-16 pt-11 sm:px-6">
      <div className="grid h-full grid-cols-2 grid-rows-[auto_auto_1fr] gap-2.5">
        <Tile k="Fleet on my architecture">
          <p className="text-[26px] font-semibold tracking-[-0.04em] text-ink"><Count to={30000} suffix="+" /></p>
          <p className="font-mono text-[10px] text-muted">devices · Solar IoT</p>
        </Tile>
        <Tile k="Throughput">
          <p className="text-[26px] font-semibold tracking-[-0.04em] text-ink">3–4M</p>
          <svg viewBox="0 0 120 24" className="mt-1 h-5 w-full" aria-hidden="true"><path className="cmd-spark" d="M0 18 C12 16 18 8 30 10 S48 20 60 12 S82 2 94 8 S112 14 120 6" fill="none" style={{ stroke: "var(--accent)" }} strokeWidth="1.5" pathLength={1} /></svg>
          <p className="font-mono text-[10px] text-muted">messages / day · shape illustrative</p>
        </Tile>

        <Tile k="Improvements" className="col-span-2">
          <div className="grid grid-cols-3 gap-2">
            {[{ v: 98, s: "%", l: "faster APIs" }, { v: 60, s: "%+", l: "faster database" }, { v: 40, s: "%", l: "faster Lambdas" }].map((m) => (
              <div key={m.l}>
                <p className="text-[20px] font-semibold tracking-[-0.03em] text-accent"><Count to={m.v} suffix={m.s} /></p>
                <div className="mt-1 h-1 overflow-hidden rounded-full bg-fg/10"><div className="cmd-bar h-full rounded-full bg-accent" style={{ ["--w" as string]: `${Math.min(100, m.v)}%` }} /></div>
                <p className="mt-1 font-mono text-[9.5px] text-muted">{m.l}</p>
              </div>
            ))}
          </div>
        </Tile>

        <Tile k="Team I lead">
          <div className="mt-1 flex flex-wrap gap-1">
            {Array.from({ length: 10 }).map((_, k) => <span key={k} className="cmd-dot h-3.5 w-3.5 rounded-full bg-accent" style={{ animationDelay: `${k * 70}ms` }} />)}
          </div>
          <p className="mt-2 font-mono text-[9.5px] leading-relaxed text-muted">10 engineers · {groups.map((g) => g.name).join(" · ")}</p>
        </Tile>
        <Tile k="AI platform">
          <ul className="mt-0.5 space-y-1">
            {AI_STATUS.map((a) => (
              <li key={a.k} className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="truncate text-ink/85">{a.k}</span>
                <span className={`shrink-0 font-mono text-[9px] uppercase ${a.s === "built" ? "text-accent" : "text-warm"}`}>{a.s}</span>
              </li>
            ))}
          </ul>
        </Tile>

        <Tile k="Decision log" className="col-span-2 hidden min-h-0 sm:block">
          <div key={feed} className="hv-in">
            <p className="font-mono text-[10px] text-accent">{adrs[feed].id}</p>
            <p className="mt-1 text-[13px] font-semibold leading-snug">{adrs[feed].title}</p>
            <p className="mt-1 line-clamp-2 text-[11.5px] leading-snug text-muted">{adrs[feed].consequences.good[0]}</p>
          </div>
        </Tile>
      </div>
    </div>
  );
}

function Tile({ k, children, className = "" }: { k: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`cmd-tile rounded-2xl border hairline bg-panel/70 p-3.5 backdrop-blur ${className}`}>
      <p className="font-mono text-[9.5px] uppercase tracking-wider text-dim">{k}</p>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}
