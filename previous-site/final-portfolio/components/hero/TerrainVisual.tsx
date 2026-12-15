"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@final/lib/gsap";
import { alpha, useThemeColors } from "@final/lib/useThemeColors";

/**
 * Hero visual: "Telemetry terrain". A wireframe landscape whose ridges are a day of telemetry
 * load (shape illustrative), drifting through 24 hours. Particles stream along the ridges toward
 * the queue; the peak is marked. Hover to read the hour.
 */
const ROWS = 22;
const COLS = 64;

function load(hour: number) {
  // daylight-shaped curve: solar sites report more while the sun is up
  const day = Math.exp(-Math.pow((hour - 13) / 4.2, 2));
  return 0.25 + 0.75 * day;
}

export default function TerrainVisual() {
  const ref = useRef<HTMLCanvasElement>(null);
  const colors = useThemeColors();
  const [hover, setHover] = useState<{ x: number; hour: number } | null>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    let W = 0, H = 0, dpr = 1, raf = 0, running = true, t = 0;
    const reduced = prefersReducedMotion();
    const parts = Array.from({ length: 90 }, () => ({ u: Math.random(), row: Math.floor(Math.random() * ROWS), sp: 0.0015 + Math.random() * 0.003 }));

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) raf = requestAnimationFrame(frame); });
    io.observe(canvas);

    // project a terrain point (u across 0..1, row depth 0..ROWS-1) to the screen
    const proj = (u: number, row: number, time: number) => {
      const depth = row / (ROWS - 1); // 0 = far, 1 = near
      const persp = 0.45 + depth * 0.75;
      const hour = ((u * 24 + time) % 24 + 24) % 24;
      const h = load(hour) * (0.6 + 0.4 * Math.sin(u * 9 + row * 0.7 + time * 0.3) * 0.5 + 0.2 * Math.sin(u * 23 - row));
      const x = W / 2 + (u - 0.5) * W * persp * 1.1;
      const yBase = H * 0.18 + depth * H * 0.72;
      const y = yBase - h * H * 0.26 * persp;
      return { x, y, h, hour, depth };
    };

    function frame() {
      if (!running) return;
      const col = colors.current;
      ctx.clearRect(0, 0, W, H);
      if (!col) { raf = requestAnimationFrame(frame); return; }
      if (!reduced) t += 0.012;
      // ridge lines, far to near
      let peak = { x: 0, y: 1e9, hour: 0 };
      for (let r = 0; r < ROWS; r++) {
        ctx.beginPath();
        for (let c = 0; c <= COLS; c++) {
          const p = proj(c / COLS, r, t);
          if (c === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
          if (r === ROWS - 6 && p.y < peak.y) peak = { x: p.x, y: p.y, hour: p.hour };
        }
        const d = r / (ROWS - 1);
        // hidden-line fill so nearer ridges occlude the ones behind them
        ctx.save();
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        ctx.fillStyle = alpha(col.bg, col.light ? 0.82 : 0.78);
        ctx.fill();
        ctx.restore();
        ctx.beginPath();
        for (let c = 0; c <= COLS; c++) { const p = proj(c / COLS, r, t); if (c === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }
        ctx.strokeStyle = alpha(r % 5 === 0 ? col.accent2 : col.accent, (col.light ? 0.22 : 0.18) + d * (col.light ? 0.5 : 0.55));
        ctx.lineWidth = 0.6 + d * 0.9;
        ctx.stroke();
      }
      // particles riding the ridges
      for (const pt of parts) {
        if (!reduced) pt.u += pt.sp;
        if (pt.u > 1) { pt.u = 0; pt.row = Math.floor(Math.random() * ROWS); }
        const p = proj(pt.u, pt.row, t);
        ctx.fillStyle = alpha(col.warm, 0.35 + p.depth * 0.6);
        const s = 1 + p.depth * 2;
        ctx.fillRect(p.x - s / 2, p.y - s / 2, s, s);
      }
      // peak marker
      ctx.strokeStyle = alpha(col.warm, 0.9);
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(peak.x, peak.y - 6); ctx.lineTo(peak.x, peak.y - 34); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = col.warm;
      ctx.beginPath(); ctx.arc(peak.x, peak.y, 3.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = "500 10.5px ui-monospace, SFMono-Regular, monospace";
      ctx.textAlign = "center";
      ctx.fillText(`peak ~${String(Math.round(peak.hour)).padStart(2, "0")}:00 · queues absorb it`, peak.x, peak.y - 40);
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [colors]);

  return (
    <div className="absolute inset-0">
      <canvas
        ref={ref}
        className="absolute inset-x-0 bottom-[110px] top-12 h-[calc(100%-158px)] w-full"
        role="img"
        aria-label="Wireframe landscape of a day of telemetry load, peaking in daylight hours."
        onPointerMove={(e) => { const b = e.currentTarget.getBoundingClientRect(); const u = (e.clientX - b.left) / b.width; setHover({ x: e.clientX - b.left, hour: Math.floor(u * 24) }); }}
        onPointerLeave={() => setHover(null)}
      />
      {hover ? <span className="pointer-events-none absolute top-14 -translate-x-1/2 rounded-full border hairline bg-bg/85 px-2 py-0.5 font-mono text-[10px] text-ink" style={{ left: hover.x }}>{String(hover.hour).padStart(2, "0")}:00</span> : null}
      <div className="absolute inset-x-5 bottom-[62px] flex items-end justify-between gap-4 sm:inset-x-7">
        <div>
          <p className="text-[14px] font-semibold tracking-[-0.01em]">A day of telemetry</p>
          <p className="mt-0.5 text-[12px] text-muted">3–4M messages, buffered by SQS so peaks never hit the database</p>
        </div>
        <p className="shrink-0 font-mono text-[9.5px] text-dim">shape illustrative</p>
      </div>
    </div>
  );
}
