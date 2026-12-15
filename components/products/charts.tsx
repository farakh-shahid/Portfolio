"use client";

import { useId, useState, type ReactNode } from "react";

/**
 * Small, dependency-free SVG charts for the product demos. Colours are passed in explicitly so each
 * product keeps its own visual identity (they don't inherit the portfolio theme).
 */

export type Series = { name: string; data: number[]; color: string; dashed?: boolean; fill?: boolean };

function smooth(pts: [number, number][]) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[Math.max(0, i - 1)], [x1, y1] = pts[i], [x2, y2] = pts[i + 1], [x3, y3] = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${(x1 + (x2 - x0) / 6).toFixed(1)} ${(y1 + (y2 - y0) / 6).toFixed(1)} ${(x2 - (x3 - x1) / 6).toFixed(1)} ${(y2 - (y3 - y1) / 6).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }
  return d;
}

/**
 * Multi-series line / area chart with optional threshold lines and shaded bands, an x-axis, a y-axis
 * and a hover readout. `kind` switches the drawing style (the "chart type" control in the IoT demo).
 */
export function LineChart({
  series, labels, height = 200, min, max, yTicks = 4, yFmt = (v) => String(Math.round(v)), thresholds = [], bands = [],
  kind = "spline", grid = "#e5e7eb", axis = "#6b7280", tooltipBg = "#fff", tooltipFg = "#111", font,
}: {
  series: Series[]; labels: string[]; height?: number; min?: number; max?: number; yTicks?: number; yFmt?: (v: number) => string;
  thresholds?: { value: number; label: string; color: string }[]; bands?: { from: number; to: number; color: string; label?: string }[];
  kind?: "line" | "spline" | "area" | "column"; grid?: string; axis?: string; tooltipBg?: string; tooltipFg?: string; font?: string;
}) {
  const W = 1000, H = height, padL = 44, padR = 12, padT = 10, padB = 24;
  const all = series.flatMap((s) => s.data).concat(thresholds.map((t) => t.value));
  const lo = min ?? Math.min(...all), hi = max ?? Math.max(...all);
  const n = labels.length;
  const x = (i: number) => padL + (i / Math.max(1, n - 1)) * (W - padL - padR);
  const y = (v: number) => padT + (1 - (v - lo) / (hi - lo || 1)) * (H - padT - padB);
  const [hov, setHov] = useState<number | null>(null);
  const id = useId().replace(/:/g, "");
  const ticks = Array.from({ length: yTicks + 1 }, (_, i) => lo + ((hi - lo) * i) / yTicks);
  const every = Math.ceil(n / 8);
  return (
    <div className="relative" style={{ fontFamily: font }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" style={{ height: H }} preserveAspectRatio="none"
        onMouseLeave={() => setHov(null)}
        onMouseMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          setHov(Math.max(0, Math.min(n - 1, Math.round(((px - padL) / (W - padL - padR)) * (n - 1)))));
        }}>
        <defs>
          {series.map((s, k) => (
            <linearGradient key={k} id={`${id}g${k}`} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor={s.color} stopOpacity="0.32" />
              <stop offset="1" stopColor={s.color} stopOpacity="0" />
            </linearGradient>
          ))}
        </defs>
        {bands.map((b, i) => (
          <g key={i}>
            <rect x={x(b.from)} y={padT} width={Math.max(0, x(b.to) - x(b.from))} height={H - padT - padB} fill={b.color} />
          </g>
        ))}
        {ticks.map((t, i) => <line key={i} x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke={grid} strokeWidth="1" vectorEffect="non-scaling-stroke" />)}
        {thresholds.map((t, i) => (
          <line key={i} x1={padL} x2={W - padR} y1={y(t.value)} y2={y(t.value)} stroke={t.color} strokeDasharray="6 5" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        ))}
        {series.map((s, k) => {
          const pts = s.data.map((v, i) => [x(i), y(v)] as [number, number]);
          if (kind === "column") {
            const bw = ((W - padL - padR) / n) * (0.7 / series.length);
            return <g key={k}>{s.data.map((v, i) => <rect key={i} x={x(i) - (bw * series.length) / 2 + k * bw} y={y(v)} width={bw - 1} height={Math.max(0, y(lo) - y(v))} rx="2" fill={s.color} opacity="0.85" />)}</g>;
          }
          const d = kind === "line" ? pts.map((p, i) => `${i ? "L" : "M"}${p[0]} ${p[1]}`).join(" ") : smooth(pts);
          const showFill = kind === "area" || s.fill;
          return (
            <g key={k}>
              {showFill ? <path d={`${d} L${x(n - 1)} ${y(lo)} L${x(0)} ${y(lo)} Z`} fill={`url(#${id}g${k})`} /> : null}
              <path d={d} fill="none" stroke={s.color} strokeWidth="2" strokeDasharray={s.dashed ? "5 5" : undefined} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
            </g>
          );
        })}
        {hov !== null ? <line x1={x(hov)} x2={x(hov)} y1={padT} y2={H - padB} stroke={axis} strokeOpacity="0.5" vectorEffect="non-scaling-stroke" /> : null}
      </svg>
      {/* axis labels as HTML so they don't stretch */}
      <div className="pointer-events-none absolute inset-0">
        {ticks.map((t, i) => (
          <span key={i} className="absolute -translate-y-1/2 text-[10px] tabular-nums" style={{ left: 0, top: `${(y(t) / H) * 100}%`, color: axis, width: `${(padL / W) * 100 - 0.6}%`, textAlign: "right" }}>{yFmt(t)}</span>
        ))}
        {labels.map((l, i) => (i % every === 0 || (i === n - 1 && (n - 1) % every >= every / 2) ? (
          <span key={i} className="absolute bottom-0 -translate-x-1/2 whitespace-nowrap text-[10px]" style={{ left: `${(x(i) / W) * 100}%`, color: axis }}>{l}</span>
        ) : null))}
        {thresholds.map((t, i) => (
          <span key={i} className="absolute -translate-y-full pr-1 text-[10px]" style={{ right: `${(padR / W) * 100}%`, top: `${(y(t.value) / H) * 100}%`, color: t.color }}>{t.label}</span>
        ))}
        {bands.filter((b) => b.label).map((b, i) => (
          <span key={i} className="absolute top-1 -translate-x-1/2 whitespace-nowrap text-[10px] font-semibold" style={{ left: `${(((x(b.from) + x(b.to)) / 2) / W) * 100}%`, color: axis }}>{b.label}</span>
        ))}
      </div>
      {hov !== null ? (
        <div className="pointer-events-none absolute top-2 z-10 min-w-[120px] rounded-lg px-2.5 py-1.5 text-[11px] shadow-lg" style={{ background: tooltipBg, color: tooltipFg, left: `clamp(0px, calc(${(x(hov) / W) * 100}% + 10px), calc(100% - 150px))` }}>
          <p className="opacity-60">{labels[hov]}</p>
          {series.map((s) => <p key={s.name} className="flex items-center gap-1.5 tabular-nums"><span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} />{s.name}: <b>{yFmt(s.data[hov])}</b></p>)}
        </div>
      ) : null}
    </div>
  );
}

/** Tiny sparkline. */
export function Spark({ data, color, w = 90, h = 26, fill = true }: { data: number[]; color: string; w?: number; h?: number; fill?: boolean }) {
  const lo = Math.min(...data), hi = Math.max(...data);
  const pts = data.map((v, i) => [(i / (data.length - 1)) * w, h - 2 - ((v - lo) / (hi - lo || 1)) * (h - 4)] as [number, number]);
  const d = smooth(pts);
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="overflow-visible">
      {fill ? <path d={`${d} L${w} ${h} L0 ${h} Z`} fill={color} opacity="0.14" /> : null}
      <path d={d} fill="none" stroke={color} strokeWidth="1.6" />
    </svg>
  );
}

/** Progress ring. */
export function Ring({ value, color, track, size = 64, stroke = 7, children }: { value: number; color: string; track: string; size?: number; stroke?: number; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, value)))} style={{ transition: "stroke-dashoffset .8s cubic-bezier(.22,1,.36,1)" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

/** Pseudo-random but stable series. */
export function series(n: number, seed: number, base: number, amp: number, drift = 0) {
  let s = seed;
  const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  return Array.from({ length: n }, (_, i) => base + Math.sin(i / 2.2 + seed) * amp * 0.6 + (r() - 0.5) * amp + drift * i);
}
