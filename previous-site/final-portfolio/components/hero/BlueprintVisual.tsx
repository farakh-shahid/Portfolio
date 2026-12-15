"use client";

import { ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useBoxSize } from "@final/lib/useBoxSize";
import { gsap, prefersReducedMotion } from "@final/lib/gsap";

/**
 * Hero visual: "C4 zoom blueprint". The Solar IoT platform at three C4 levels — system context,
 * containers, and the components inside the telemetry service. Click a zoomable box (or let the
 * tour run) to dive in; the drawing redraws itself at each level.
 */
type B = { id: string; label: string; sub: string; x: number; y: number; w?: number; kind?: "system" | "person" | "ext" | "store" | "svc"; zoom?: boolean };
type Level = { name: string; title: string; boundary?: string; boxes: B[]; links: [string, string, string?][] };

const LEVELS: Level[] = [
  {
    name: "Context",
    title: "System context",
    boxes: [
      { id: "sites", label: "Solar sites", sub: "30,000+ devices", x: 16, y: 26, kind: "person" },
      { id: "ops", label: "Operators", sub: "real-time dashboards", x: 16, y: 74, kind: "person" },
      { id: "sys", label: "Solar IoT platform", sub: "ingest · process · serve", x: 54, y: 50, w: 30, kind: "system", zoom: true },
      { id: "eng", label: "Engineering team", sub: "monitoring · RCA", x: 88, y: 26, kind: "person" },
      { id: "aws", label: "AWS", sub: "managed services", x: 88, y: 74, kind: "ext" },
    ],
    links: [["sites", "sys", "MQTT"], ["sys", "ops", "live data"], ["eng", "sys"], ["sys", "aws"]],
  },
  {
    name: "Containers",
    title: "Containers",
    boundary: "Solar IoT platform",
    boxes: [
      { id: "iot", label: "IoT Core", sub: "MQTT ingest", x: 13, y: 50, kind: "ext" },
      { id: "sqs", label: "SQS", sub: "queue + DLQ each", x: 33, y: 50, kind: "store" },
      { id: "tel", label: "Telemetry λ", sub: "hot path", x: 55, y: 22, kind: "svc", zoom: true },
      { id: "cfg", label: "Command λ", sub: "status", x: 55, y: 50, kind: "svc" },
      { id: "wl", label: "Config · State λ", sub: "shadow · presence", x: 55, y: 78, kind: "svc" },
      { id: "redis", label: "Redis", sub: "locks · cache · Pub/Sub", x: 80, y: 24, kind: "store" },
      { id: "pg", label: "PostgreSQL", sub: "insert-only", x: 82, y: 76, kind: "store" },
    ],
    links: [["iot", "sqs"], ["sqs", "tel"], ["sqs", "cfg"], ["sqs", "wl"], ["tel", "redis"], ["tel", "pg"], ["cfg", "pg"], ["wl", "pg"], ["cfg", "redis"]],
  },
  {
    name: "Components",
    title: "Components · Telemetry λ",
    boundary: "Telemetry λ",
    boxes: [
      { id: "h", label: "Batch handler", sub: "reads SQS batch", x: 14, y: 50, kind: "svc" },
      { id: "lock", label: "Lock guard", sub: "Redis lock per message", x: 42, y: 24, kind: "svc" },
      { id: "cache", label: "Identifier cache", sub: "skips repeat lookups", x: 42, y: 76, kind: "svc" },
      { id: "w", label: "Insert writer", sub: "new rows only", x: 72, y: 36, kind: "svc" },
      { id: "pub", label: "Event publisher", sub: "Redis Pub/Sub", x: 72, y: 72, kind: "svc" },
    ],
    links: [["h", "lock"], ["h", "cache"], ["lock", "w"], ["cache", "w"], ["w", "pub"]],
  },
];

const KIND: Record<NonNullable<B["kind"]>, string> = {
  system: "var(--accent)",
  person: "var(--muted)",
  ext: "var(--muted)",
  store: "var(--accent-2)",
  svc: "var(--accent)",
};

export default function BlueprintVisual() {
  const [lv, setLv] = useState(0);
  const [tour, setTour] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const { w, h } = useBoxSize(stage);
  const from = useRef<{ x: number; y: number; s: number; dir: 1 | -1 } | null>(null);
  const L = LEVELS[lv];
  const byId = new Map(L.boxes.map((b) => [b.id, b]));

  useEffect(() => {
    if (prefersReducedMotion()) setTour(false);
  }, []);
  useEffect(() => {
    if (!tour) return;
    const t = setTimeout(() => go(lv === LEVELS.length - 1 ? 0 : lv + 1), 4200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lv, tour]);

  const go = (next: number, el?: HTMLElement | null) => {
    if (next === lv) return;
    const box = stage.current;
    if (box) {
      const sb = box.getBoundingClientRect();
      const zoomBox = el ?? box.querySelector<HTMLElement>("[data-zoom]");
      if (next > lv && zoomBox) {
        const r = zoomBox.getBoundingClientRect();
        from.current = { x: r.left + r.width / 2 - (sb.left + sb.width / 2), y: r.top + r.height / 2 - (sb.top + sb.height / 2), s: Math.max(0.15, r.width / sb.width), dir: 1 };
      } else from.current = { x: 0, y: 0, s: 1.6, dir: -1 };
    }
    setLv(next);
  };

  useLayoutEffect(() => {
    const f = from.current;
    const box = stage.current;
    if (!f || !box || prefersReducedMotion()) return;
    gsap.fromTo(box, { x: f.x, y: f.y, scale: f.s, opacity: f.dir === 1 ? 0.2 : 0 }, { x: 0, y: 0, scale: 1, opacity: 1, duration: 0.9, ease: "expo.inOut", clearProps: "transform" });
    from.current = null;
  }, [lv]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="bp-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />

      {/* breadcrumb */}
      <div className="absolute inset-x-5 top-11 z-10 flex flex-wrap items-center justify-between gap-2 sm:inset-x-7">
        <nav aria-label="Zoom level" className="flex items-center gap-1 font-mono text-[11px]">
          {LEVELS.map((l, k) => (
            <span key={l.name} className="flex items-center gap-1">
              {k > 0 ? <ChevronRight className="h-3 w-3 text-dim" /> : null}
              <button type="button" onClick={() => { setTour(false); go(k); }} className={`rounded px-1.5 py-0.5 transition-colors ${k === lv ? "bg-accent/15 text-accent" : "text-dim hover:text-ink"}`}>
                L{k + 1}<span className="hidden sm:inline"> {l.name}</span>
              </button>
            </span>
          ))}
        </nav>
        <span className="hidden font-mono text-[10px] text-dim sm:inline">C4 model · Solar IoT</span>
      </div>

      <div ref={stage} className="absolute inset-x-4 bottom-[64px] top-[84px] sm:inset-x-6">
        {/* frame + dimension marks */}
        <div className="absolute inset-0 rounded-xl border border-dashed" style={{ borderColor: "color-mix(in srgb, var(--accent-2) 35%, transparent)" }} />
        {L.boundary ? (
          <div key={`b-${lv}`} className="hv-in absolute inset-3 rounded-lg border-2" style={{ borderColor: "color-mix(in srgb, var(--accent) 40%, transparent)" }}>
            <span className="absolute -top-2.5 left-4 bg-bg px-2 font-mono text-[10px] text-accent">[{L.boundary}]</span>
          </div>
        ) : null}
        <p key={`t-${lv}`} className="hv-in absolute bottom-2 left-4 font-mono text-[10px] text-dim">{L.title.toUpperCase()}</p>

        <svg key={`s-${lv}`} className="absolute inset-0 h-full w-full overflow-visible" viewBox={`0 0 ${w || 1} ${h || 1}`} aria-hidden="true">
          {L.links.map(([a, b]) => {
            const p = byId.get(a)!, q = byId.get(b)!;
            return <line key={`${a}-${b}-${w}`} x1={(p.x / 100) * w} y1={(p.y / 100) * h} x2={(q.x / 100) * w} y2={(q.y / 100) * h} pathLength={1} className="evo-edge" style={{ stroke: "var(--accent-2)", animationDelay: "0.25s" }} />;
          })}
        </svg>
        {L.links.filter((l) => l[2]).map(([a, b, label]) => {
          const p = byId.get(a)!, q = byId.get(b)!;
          return (
            <span key={`l-${lv}-${a}-${b}`} className="hv-in absolute -translate-x-1/2 -translate-y-1/2 rounded bg-bg/90 px-1.5 font-mono text-[9.5px] text-accent-2" style={{ left: `${(p.x + q.x) / 2}%`, top: `${(p.y + q.y) / 2}%` }}>
              {label}
            </span>
          );
        })}

        {L.boxes.map((b, k) => {
          const Tag = b.zoom ? "button" : "div";
          return (
            <Tag
              key={`${lv}-${b.id}`}
              {...(b.zoom ? { type: "button" as const, "data-zoom": true, onClick: (e: React.MouseEvent<HTMLElement>) => { setTour(false); go(lv + 1, e.currentTarget); } } : {})}
              className={`bp-box hv-in absolute -translate-x-1/2 -translate-y-1/2 rounded-md border bg-panel/90 px-1.5 py-1 text-left backdrop-blur sm:px-3 sm:py-2 ${b.zoom ? "cursor-zoom-in transition-shadow hover:shadow-[0_0_0_4px_color-mix(in_srgb,var(--accent)_20%,transparent)]" : ""} ${b.kind === "person" ? "rounded-2xl" : ""}`}
              style={{ left: `${b.x}%`, top: `${b.y}%`, width: b.w ? `${b.w}%` : undefined, borderColor: KIND[b.kind ?? "svc"], borderStyle: b.kind === "ext" ? "dashed" : "solid", animationDelay: `${0.1 + k * 0.06}s` }}
            >
              <span className="bp-tick bp-tl" /><span className="bp-tick bp-br" />
              <span className="flex items-center gap-1.5 whitespace-nowrap text-[10px] font-semibold sm:text-[12.5px]">
                {b.label}
                {b.zoom ? <ZoomIn className="h-3.5 w-3.5 text-accent" /> : null}
              </span>
              <span className="hidden whitespace-nowrap font-mono text-[9.5px] text-muted sm:block">{b.sub}</span>
            </Tag>
          );
        })}

        {lv > 0 ? (
          <button type="button" onClick={() => { setTour(false); go(lv - 1); }} className="absolute bottom-2 right-3 flex items-center gap-1 rounded-full border border-fg/15 bg-bg/80 px-2.5 py-1 font-mono text-[10px] text-muted hover:text-ink">
            <ZoomOut className="h-3 w-3" /> zoom out
          </button>
        ) : null}
      </div>
    </div>
  );
}
