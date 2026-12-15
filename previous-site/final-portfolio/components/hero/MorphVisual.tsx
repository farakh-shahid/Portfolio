"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@final/lib/gsap";
import { alpha, useThemeColors } from "@final/lib/useThemeColors";

/**
 * Hero visual: "Particle morph". ~1,400 particles flow between three forms — "7+" years,
 * a system graph, and a rotating globe — each with a caption. The pointer pushes particles aside.
 */
const SHAPES = [
  { key: "years", caption: "7+ years building production systems" },
  { key: "graph", caption: "Distributed systems, designed end to end" },
  { key: "globe", caption: "30,000+ devices on one platform" },
] as const;
const N = 1400;

type Pt = { x: number; y: number; z?: number };

function sampleText(w: number, h: number): Pt[] {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `700 ${Math.floor(h * 0.62)}px ui-sans-serif, system-ui, sans-serif`;
  g.fillText("7+", w / 2, h / 2);
  const d = g.getImageData(0, 0, w, h).data;
  const pts: Pt[] = [];
  for (let y = 0; y < h; y += 3) for (let x = 0; x < w; x += 3) if (d[(y * w + x) * 4 + 3] > 128) pts.push({ x: x - w / 2, y: y - h / 2 });
  return pts;
}

function sampleGraph(r: number): Pt[] {
  const nodes: Pt[] = [[-0.85, -0.2], [-0.45, -0.6], [-0.4, 0.35], [0, -0.1], [0.4, -0.55], [0.45, 0.4], [0.85, 0], [0, 0.7]].map(([x, y]) => ({ x: x * r, y: y * r }));
  const edges = [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [3, 5], [4, 6], [5, 6], [2, 7], [5, 7]];
  const pts: Pt[] = [];
  nodes.forEach((n) => { for (let k = 0; k < 70; k++) { const a = Math.random() * Math.PI * 2, rr = Math.sqrt(Math.random()) * r * 0.09; pts.push({ x: n.x + Math.cos(a) * rr, y: n.y + Math.sin(a) * rr }); } });
  edges.forEach(([a, b]) => { for (let k = 0; k < 60; k++) { const t = Math.random(); pts.push({ x: nodes[a].x + (nodes[b].x - nodes[a].x) * t, y: nodes[a].y + (nodes[b].y - nodes[a].y) * t }); } });
  return pts;
}

function sampleGlobe(): Pt[] {
  const pts: Pt[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let k = 0; k < N; k++) {
    const y = 1 - (k / (N - 1)) * 2, rad = Math.sqrt(1 - y * y), th = golden * k;
    pts.push({ x: Math.cos(th) * rad, y, z: Math.sin(th) * rad });
  }
  return pts;
}

export default function MorphVisual() {
  const ref = useRef<HTMLCanvasElement>(null);
  const colors = useThemeColors();
  const [shape, setShape] = useState(0);
  const shapeRef = useRef(0);
  shapeRef.current = shape;

  useEffect(() => {
    const reduced = prefersReducedMotion();
    const t = reduced ? 0 : window.setInterval(() => setShape((s) => (s + 1) % SHAPES.length), 4200);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let W = 0, H = 0, dpr = 1, raf = 0, running = true;
    let targets: Pt[][] = [];
    const P = Array.from({ length: N }, () => ({ x: (Math.random() - 0.5) * 600, y: (Math.random() - 0.5) * 600, vx: 0, vy: 0, c: Math.random() }));
    const mouse = { x: -9999, y: -9999 };
    let rot = 0;

    const build = () => {
      const r = Math.min(W, H) * 0.34;
      const pick = (src: Pt[]) => Array.from({ length: N }, (_, k) => src[Math.floor((k * 7919) % src.length)]);
      targets = [pick(sampleText(Math.round(r * 2.6), Math.round(r * 1.4))), pick(sampleGraph(r)), sampleGlobe()];
    };
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) raf = requestAnimationFrame(frame); });
    io.observe(canvas);
    const move = (e: PointerEvent) => { const b = canvas.getBoundingClientRect(); mouse.x = e.clientX - b.left - W / 2; mouse.y = e.clientY - b.top - H / 2; };
    const leave = () => { mouse.x = mouse.y = -9999; };
    canvas.addEventListener("pointermove", move); canvas.addEventListener("pointerleave", leave);

    function frame() {
      if (!running) return;
      const col = colors.current;
      ctx.clearRect(0, 0, W, H);
      if (!col) { raf = requestAnimationFrame(frame); return; }
      rot += 0.004;
      const s = shapeRef.current;
      const tg = targets[s];
      const R = Math.min(W, H) * 0.34;
      const tones = [col.accent, col.accent2, col.warm];
      for (let k = 0; k < N; k++) {
        const p = P[k];
        let tx: number, ty: number, depth = 1;
        const t = tg[k];
        if (s === 2) {
          const x = t.x * Math.cos(rot) + (t.z ?? 0) * Math.sin(rot);
          const z = -t.x * Math.sin(rot) + (t.z ?? 0) * Math.cos(rot);
          tx = x * R; ty = t.y * R; depth = (z + 1.4) / 2.4;
        } else { tx = t.x; ty = t.y; }
        const dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 3600) { const f = (3600 - d2) / 3600; p.vx += (dx / Math.sqrt(d2 + 1)) * f * 2.2; p.vy += (dy / Math.sqrt(d2 + 1)) * f * 2.2; }
        p.vx += (tx - p.x) * 0.045; p.vy += (ty - p.y) * 0.045;
        p.vx *= 0.82; p.vy *= 0.82;
        p.x += p.vx; p.y += p.vy;
        const tone = tones[p.c < 0.62 ? 0 : p.c < 0.85 ? 1 : 2];
        ctx.fillStyle = alpha(tone, (col.light ? 0.75 : 0.85) * (0.35 + 0.65 * depth));
        const size = (s === 2 ? 1.2 + depth * 1.3 : 1.6);
        ctx.fillRect(W / 2 + p.x - size / 2, H / 2 + p.y - size / 2, size, size);
      }
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); canvas.removeEventListener("pointermove", move); canvas.removeEventListener("pointerleave", leave); };
  }, [colors]);

  return (
    <div className="absolute inset-0">
      <canvas ref={ref} className="absolute inset-x-0 bottom-[100px] top-10 h-[calc(100%-140px)] w-full" role="img" aria-label="Particles forming 7+, then a system graph, then a rotating globe." />
      <div className="absolute inset-x-0 bottom-[62px] flex flex-col items-center gap-2 px-6 text-center">
        <p key={SHAPES[shape].key} className="hv-in text-[14px] font-medium tracking-[-0.01em] text-ink">{SHAPES[shape].caption}</p>
        <div className="flex gap-1.5">
          {SHAPES.map((s, k) => <button key={s.key} type="button" onClick={() => setShape(k)} aria-label={s.caption} className={`h-1 rounded-full transition-all duration-500 ${k === shape ? "w-6 bg-accent" : "w-1.5 bg-fg/20"}`} />)}
        </div>
      </div>
    </div>
  );
}
