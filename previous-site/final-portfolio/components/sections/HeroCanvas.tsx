"use client";

import { useEffect, useRef } from "react";

type N = { id: string; label: string; x: number; y: number; tone: "edge" | "core" | "data" | "ai" };

// A living map of the systems I build: edge → ingest → queues → compute → data → AI.
const NODES: N[] = [
  { id: "dev", label: "IoT devices", x: 0.08, y: 0.22, tone: "edge" },
  { id: "web", label: "Next.js apps", x: 0.08, y: 0.62, tone: "edge" },
  { id: "iot", label: "AWS IoT Core", x: 0.3, y: 0.14, tone: "core" },
  { id: "gw", label: "API Gateway", x: 0.3, y: 0.56, tone: "core" },
  { id: "sqs", label: "SQS", x: 0.5, y: 0.3, tone: "core" },
  { id: "lam", label: "Lambda", x: 0.66, y: 0.12, tone: "core" },
  { id: "nest", label: "NestJS", x: 0.52, y: 0.7, tone: "core" },
  { id: "redis", label: "Redis", x: 0.84, y: 0.24, tone: "data" },
  { id: "pg", label: "PostgreSQL", x: 0.76, y: 0.5, tone: "data" },
  { id: "vec", label: "pgvector", x: 0.72, y: 0.78, tone: "data" },
  { id: "llm", label: "LLM", x: 0.92, y: 0.62, tone: "ai" },
  { id: "agent", label: "Agents · MCP", x: 0.9, y: 0.9, tone: "ai" },
];
const EDGES: [string, string][] = [
  ["dev", "iot"], ["iot", "sqs"], ["sqs", "lam"], ["lam", "redis"], ["lam", "pg"], ["redis", "pg"],
  ["web", "gw"], ["gw", "nest"], ["nest", "pg"], ["nest", "sqs"], ["nest", "vec"], ["vec", "llm"], ["pg", "llm"], ["llm", "agent"], ["agent", "vec"],
];
type Theme = { tone: Record<N["tone"], string>; ink: string; panel: string; dust: string; light: boolean };

/** Colours come from the active theme's CSS tokens, so the canvas re-skins with light/dark mode. */
function readTheme(): Theme {
  const root = document.querySelector(".final-root") ?? document.documentElement;
  const cs = getComputedStyle(root);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  const light = document.documentElement.dataset.scheme === "light";
  return {
    tone: { edge: v("--muted"), core: v("--accent"), data: v("--accent-2"), ai: v("--warm") },
    ink: v("--ink"),
    panel: v("--panel"),
    dust: light ? "rgba(10,20,19,0.16)" : "rgba(255,255,255,0.18)",
    light,
  };
}

export default function HeroCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const font = getComputedStyle(document.body).fontFamily;
    const byId = new Map(NODES.map((n) => [n.id, n]));
    const edges = EDGES.map(([a, b]) => ({ a: byId.get(a)!, b: byId.get(b)! }));
    const packets = edges.flatMap((e, i) => [0, 1].map((k) => ({ e, t: (i * 0.137 + k * 0.5) % 1, speed: 0.0016 + ((i * 7 + k * 3) % 5) * 0.0005 })));
    const dust = Array.from({ length: 46 }, (_, i) => ({ x: ((i * 97) % 100) / 100, y: ((i * 61) % 100) / 100, r: 0.6 + (i % 3) * 0.5, s: 0.00008 + (i % 5) * 0.00004 }));

    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, hover: N | null = null;
    let theme = readTheme();
    const TONE = () => theme.tone;
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reduced) draw(0);
    };

    const pos = (n: N) => {
      const px = (mouse.x - 0.5) * 18, py = (mouse.y - 0.5) * 14;
      const depth = n.tone === "edge" ? 0.4 : n.tone === "ai" ? 1.2 : 0.8;
      return { x: 40 + n.x * (w - 80) + px * depth, y: 30 + n.y * (h - 60) + py * depth };
    };

    const roundRect = (x: number, y: number, rw: number, rh: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + rw, y, x + rw, y + rh, r); ctx.arcTo(x + rw, y + rh, x, y + rh, r);
      ctx.arcTo(x, y + rh, x, y, r); ctx.arcTo(x, y, x + rw, y, r); ctx.closePath();
    };

    const draw = (time: number) => {
      mouse.x += (mouse.tx - mouse.x) * 0.06; mouse.y += (mouse.ty - mouse.y) * 0.06;
      ctx.clearRect(0, 0, w, h);

      for (const d of dust) {
        d.y -= d.s * 16; if (d.y < 0) d.y = 1;
        ctx.fillStyle = theme.dust;
        ctx.beginPath(); ctx.arc(d.x * w, d.y * h, d.r, 0, Math.PI * 2); ctx.fill();
      }

      for (const { a, b } of edges) {
        const p = pos(a), q = pos(b);
        const lit = hover && (hover === a || hover === b);
        const g = ctx.createLinearGradient(p.x, p.y, q.x, q.y);
        g.addColorStop(0, TONE()[a.tone]); g.addColorStop(1, TONE()[b.tone]);
        ctx.strokeStyle = g; ctx.globalAlpha = lit ? 0.85 : hover ? 0.08 : theme.light ? 0.32 : 0.22; ctx.lineWidth = lit ? 1.6 : 1;
        ctx.beginPath(); ctx.moveTo(p.x, p.y);
        const mx = (p.x + q.x) / 2;
        ctx.bezierCurveTo(mx, p.y, mx, q.y, q.x, q.y); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const k of packets) {
        if (!reduced) k.t = (k.t + k.speed) % 1;
        const p = pos(k.e.a), q = pos(k.e.b), t = k.t, mx = (p.x + q.x) / 2;
        const u = 1 - t;
        const x = u * u * u * p.x + 3 * u * u * t * mx + 3 * u * t * t * mx + t * t * t * q.x;
        const y = u * u * u * p.y + 3 * u * u * t * p.y + 3 * u * t * t * q.y + t * t * t * q.y;
        const lit = !hover || hover === k.e.a || hover === k.e.b;
        ctx.globalAlpha = lit ? 1 : 0.15;
        ctx.shadowColor = TONE()[k.e.b.tone]; ctx.shadowBlur = theme.light ? 6 : 12;
        ctx.fillStyle = TONE()[k.e.b.tone];
        ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;

      ctx.font = `500 12px ${font}`;
      ctx.textBaseline = "middle";
      for (const n of NODES) {
        const p = pos(n);
        const tw = ctx.measureText(n.label).width;
        const bw = tw + 30, bh = 30;
        const lit = hover === n;
        const pulse = reduced ? 0 : (Math.sin(time / 600 + n.x * 9) + 1) / 2;
        ctx.globalAlpha = hover && !lit ? 0.45 : 1;
        ctx.shadowColor = TONE()[n.tone]; ctx.shadowBlur = theme.light ? (lit ? 18 : 3 + pulse * 4) : lit ? 26 : 8 + pulse * 6;
        roundRect(p.x - bw / 2, p.y - bh / 2, bw, bh, 9);
        ctx.fillStyle = theme.panel; ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = TONE()[n.tone]; ctx.globalAlpha *= lit ? 1 : theme.light ? 0.7 : 0.55; ctx.lineWidth = 1; ctx.stroke();
        ctx.globalAlpha = hover && !lit ? 0.5 : 1;
        ctx.fillStyle = TONE()[n.tone];
        ctx.beginPath(); ctx.arc(p.x - bw / 2 + 12, p.y, 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = theme.ink; ctx.fillText(n.label, p.x - bw / 2 + 21, p.y + 0.5);
      }
      ctx.globalAlpha = 1;
    };

    const loop = (time: number) => { if (visible) draw(time); raf = requestAnimationFrame(loop); };

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width; mouse.ty = (e.clientY - r.top) / r.height;
      const x = e.clientX - r.left, y = e.clientY - r.top;
      hover = NODES.find((n) => { const p = pos(n); return Math.abs(p.x - x) < 60 && Math.abs(p.y - y) < 18; }) ?? null;
      canvas.style.cursor = hover ? "pointer" : "default";
      if (reduced) draw(0);
    };
    const onLeave = () => { hover = null; mouse.tx = 0.5; mouse.ty = 0.5; if (reduced) draw(0); };

    const mo = new MutationObserver(() => { theme = readTheme(); if (reduced) draw(0); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-scheme", "data-palette"] });
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }); io.observe(canvas);
    canvas.addEventListener("pointermove", onMove); canvas.addEventListener("pointerleave", onLeave);
    resize();
    if (!reduced) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); mo.disconnect();
      canvas.removeEventListener("pointermove", onMove); canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="h-full w-full"
      role="img"
      aria-label="Animated architecture map: IoT devices and Next.js apps flow through AWS IoT Core, API Gateway, SQS, Lambda and NestJS into Redis, PostgreSQL and pgvector, feeding LLMs and agents."
    />
  );
}
