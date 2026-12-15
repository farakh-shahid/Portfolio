"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight, ChevronLeft, ChevronRight, ChevronsUpDown, MoreHorizontal, Search, type LucideIcon } from "lucide-react";
import { Spark } from "@/components/products/charts";

/** Theme, primitives and SVG/HTML charts for the Tessera admin template (fictional product). */

export type Theme = { bg: string; panel: string; ink: string; muted: string; dim: string; line: string; soft: string; dark: boolean; accent: string; pal: string[] };

export const ACCENTS = { indigo: "#6366F1", teal: "#14B8A6", rose: "#F43F5E", orange: "#F97316" } as const;
export type AccentId = keyof typeof ACCENTS;
const BASE = ["#F59E0B", "#38BDF8", "#EC4899", "#8B5CF6", "#22C55E"];
const CLASH: Record<AccentId, string> = { indigo: "#8B5CF6", teal: "#22C55E", rose: "#EC4899", orange: "#F59E0B" };

export function makeTheme(dark: boolean, accent: AccentId): Theme {
  const a = ACCENTS[accent];
  const pal = [a, ...BASE.filter((c) => c !== CLASH[accent])];
  return dark
    ? { bg: "#0E1120", panel: "#161A2D", ink: "#E8EAF4", muted: "#9AA0B9", dim: "#646A86", line: "#252A41", soft: "#1D2238", dark, accent: a, pal }
    : { bg: "#F4F6FB", panel: "#FFFFFF", ink: "#1D2134", muted: "#6A7086", dim: "#A1A7B9", line: "#E8EBF2", soft: "#F2F4F9", dark, accent: a, pal };
}

export const tint = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

const reduce = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Animated number (eases from 0 whenever `v` or `k` changes). */
export function useCount(v: number, k: string) {
  const [d, setD] = useState(reduce() ? v : 0);
  useEffect(() => {
    if (reduce()) { setD(v); return; }
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 900);
      setD(v * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [v, k]);
  return d;
}

/** True one frame after mount, for grow-in transitions. */
export function useGrown(k: string) {
  const [g, setG] = useState(false);
  useEffect(() => {
    setG(false);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setG(true)));
    return () => cancelAnimationFrame(id);
  }, [k]);
  return g;
}

export function Card({ T, title, sub, action, children, className = "", pad = true }: { T: Theme; title?: string; sub?: string; action?: ReactNode; children: ReactNode; className?: string; pad?: boolean }) {
  return (
    <section className={`min-w-0 rounded-2xl border ${className}`} style={{ background: T.panel, borderColor: T.line, boxShadow: T.dark ? "none" : "0 1px 2px rgba(16,24,40,0.04)" }}>
      {title ? (
        <header className="flex items-start justify-between gap-3 px-4 pt-3.5">
          <div className="min-w-0">
            <h3 className="truncate text-[13.5px] font-bold" style={{ color: T.ink }}>{title}</h3>
            {sub ? <p className="truncate text-[11.5px]" style={{ color: T.dim }}>{sub}</p> : null}
          </div>
          {action}
        </header>
      ) : null}
      <div className={pad ? "p-4 pt-3" : ""}>{children}</div>
    </section>
  );
}

export function Menu({ T, items }: { T: Theme; items: { label: string; onClick: () => void }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-label="Card options" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="grid h-7 w-7 place-items-center rounded-lg" style={{ color: T.muted, background: open ? T.soft : "transparent" }}>
        <MoreHorizontal className="h-4 w-4" />
      </button>
      {open ? (
        <div className="absolute right-0 z-30 mt-1 w-40 rounded-xl border p-1 shadow-xl" style={{ background: T.panel, borderColor: T.line }}>
          {items.map((i) => (
            <button key={i.label} type="button" onClick={() => { setOpen(false); i.onClick(); }} className="block w-full rounded-lg px-2.5 py-1.5 text-left text-[12px]" style={{ color: T.ink }}
              onMouseEnter={(e) => (e.currentTarget.style.background = T.soft)} onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}>{i.label}</button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Kpi({ T, icon: I, label, value, fmt, delta, color, spark, k }: { T: Theme; icon: LucideIcon; label: string; value: number; fmt: (v: number) => string; delta: number; color: string; spark: number[]; k: string }) {
  const v = useCount(value, k);
  const up = delta >= 0;
  return (
    <div className="min-w-0 rounded-2xl border p-3.5" style={{ background: T.panel, borderColor: T.line }}>
      <div className="flex items-start justify-between">
        <span className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: tint(color, T.dark ? 0.2 : 0.12), color }}><I className="h-[18px] w-[18px]" /></span>
        <Spark data={spark} color={color} w={76} h={30} />
      </div>
      <p className="mt-2.5 text-[11.5px] font-medium" style={{ color: T.muted }}>{label}</p>
      <div className="flex items-end justify-between gap-2">
        <p className="truncate whitespace-nowrap text-[20px] font-extrabold tabular-nums tracking-tight" style={{ color: T.ink }}>{fmt(v)}</p>
        <span className="mb-1 flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[10.5px] font-bold" style={{ background: tint(up ? "#22C55E" : "#F43F5E", 0.14), color: up ? "#16A34A" : "#E11D48" }}>
          {up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}{Math.abs(delta).toFixed(1)}%
        </span>
      </div>
    </div>
  );
}

export function Legend({ T, items, off, toggle }: { T: Theme; items: { name: string; color: string }[]; off?: Set<string>; toggle?: (n: string) => void }) {
  return (
    <div className="flex flex-wrap gap-x-3 gap-y-1">
      {items.map((i) => {
        const hidden = off?.has(i.name);
        return (
          <button key={i.name} type="button" onClick={() => toggle?.(i.name)} aria-pressed={!hidden} disabled={!toggle} className="flex items-center gap-1.5 text-[11px] font-medium" style={{ color: hidden ? T.dim : T.muted, textDecoration: hidden ? "line-through" : "none" }}>
            <span className="h-2 w-2 rounded-full" style={{ background: hidden ? T.dim : i.color }} />{i.name}
          </button>
        );
      })}
    </div>
  );
}

/* ───────────── Bars (grouped / stacked / horizontal) ───────────── */

export function Bars({ T, labels, series, stacked, height = 200, fmt = (v) => String(Math.round(v)), k }: {
  T: Theme; labels: string[]; series: { name: string; color: string; data: number[] }[]; stacked?: boolean; height?: number; fmt?: (v: number) => string; k: string;
}) {
  const grown = useGrown(k);
  const [hov, setHov] = useState<number | null>(null);
  const totals = labels.map((_, i) => series.reduce((a, s) => a + s.data[i], 0));
  const max = Math.max(1, ...(stacked ? totals : series.flatMap((s) => s.data))) * 1.1;
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const every = Math.ceil(labels.length / 10);
  const gap = labels.length > 20 ? "1%" : labels.length > 10 ? "2%" : "4%";
  return (
    <div className="relative" style={{ height }}>
      <div className="absolute inset-0 bottom-5 left-9">
        {ticks.map((t) => (
          <div key={t} className="absolute inset-x-0 border-t" style={{ bottom: `${t * 100}%`, borderColor: T.line, borderStyle: t ? "dashed" : "solid" }}>
            <span className="absolute -left-9 -translate-y-1/2 text-[10px] tabular-nums" style={{ color: T.dim, width: 32, textAlign: "right" }}>{fmt(max * t)}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end px-1" style={{ gap }}>
          {labels.map((l, i) => (
            <div key={i} className="relative flex h-full flex-1 items-end justify-center gap-[2px]" onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)}>
              {hov === i ? <div className="absolute inset-0 -mx-[6%] rounded-md" style={{ background: T.soft }} /> : null}
              {stacked ? (
                <div className="relative flex w-full max-w-[34px] flex-col-reverse overflow-hidden rounded-t-md transition-[height] duration-700 ease-out" style={{ height: grown ? `${(totals[i] / max) * 100}%` : "0%" }}>
                  {series.map((s) => <div key={s.name} style={{ height: `${(s.data[i] / (totals[i] || 1)) * 100}%`, background: s.color }} />)}
                </div>
              ) : series.map((s) => (
                <div key={s.name} className="relative w-full max-w-[16px] rounded-t-[4px] transition-[height] duration-700 ease-out" style={{ height: grown ? `${(s.data[i] / max) * 100}%` : "0%", background: s.color, transitionDelay: `${i * 18}ms` }} />
              ))}
              {hov === i ? (
                <div className="pointer-events-none absolute bottom-full z-20 mb-1 min-w-[120px] rounded-lg px-2.5 py-1.5 text-[11px] shadow-xl" style={{ background: T.dark ? "#0B0E1A" : "#1D2134", color: "#fff" }}>
                  <p className="opacity-60">{l}</p>
                  {series.map((s) => <p key={s.name} className="flex items-center gap-1.5 whitespace-nowrap tabular-nums"><span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} />{s.name}: <b>{fmt(s.data[i])}</b></p>)}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 left-9 flex px-1" style={{ gap }}>
        {labels.map((l, i) => <span key={i} className="relative h-3.5 flex-1">{i % every === 0 ? <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px]" style={{ color: T.dim }}>{l}</span> : null}</span>)}
      </div>
    </div>
  );
}

export function HBars({ T, rows, fmt = (v) => String(v), k, max }: { T: Theme; rows: { label: string; value: number; color: string; note?: string }[]; fmt?: (v: number) => string; k: string; max?: number }) {
  const grown = useGrown(k);
  const m = max ?? Math.max(...rows.map((r) => r.value));
  return (
    <ul className="space-y-2.5">
      {rows.map((r, i) => (
        <li key={r.label}>
          <div className="flex justify-between text-[12px]"><span className="font-semibold" style={{ color: T.ink }}>{r.label}</span><span className="tabular-nums" style={{ color: T.muted }}>{fmt(r.value)}{r.note ? <span style={{ color: T.dim }}> · {r.note}</span> : null}</span></div>
          <div className="mt-1 h-2 overflow-hidden rounded-full" style={{ background: T.soft }}>
            <div className="h-full rounded-full transition-[width] duration-700 ease-out" style={{ width: grown ? `${(r.value / m) * 100}%` : "0%", background: r.color, transitionDelay: `${i * 60}ms` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ───────────── Donut / Gauge ───────────── */

export function Donut({ T, parts, size = 150, center, k }: { T: Theme; parts: { name: string; value: number; color: string }[]; size?: number; center?: string; k: string }) {
  const grown = useGrown(k);
  const [hov, setHov] = useState<number | null>(null);
  const total = parts.reduce((a, p) => a + p.value, 0);
  const r = 42, c = 2 * Math.PI * r;
  let acc = 0;
  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 100 100" className="-rotate-90">
          <circle cx="50" cy="50" r={r} fill="none" stroke={T.soft} strokeWidth="11" />
          {parts.map((p, i) => {
            const len = (p.value / total) * c;
            const el = (
              <circle key={p.name} cx="50" cy="50" r={r} fill="none" stroke={p.color} strokeWidth={hov === i ? 14 : 11} strokeDasharray={`${grown ? Math.max(0, len - 1.2) : 0} ${c}`} strokeDashoffset={-acc}
                style={{ transition: "stroke-dasharray .9s cubic-bezier(.22,1,.36,1), stroke-width .2s" }} onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)} className="cursor-pointer" />
            );
            acc += len;
            return el;
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-[19px] font-extrabold tabular-nums" style={{ color: T.ink }}>{hov !== null ? `${Math.round((parts[hov].value / total) * 100)}%` : center ?? total.toLocaleString()}</p>
            <p className="text-[10.5px]" style={{ color: T.dim }}>{hov !== null ? parts[hov].name : "Total"}</p>
          </div>
        </div>
      </div>
      <ul className="min-w-0 flex-1 space-y-1.5">
        {parts.map((p, i) => (
          <li key={p.name} className="flex items-center gap-2 text-[12px]" onMouseEnter={() => setHov(i)} onMouseLeave={() => setHov(null)} style={{ opacity: hov === null || hov === i ? 1 : 0.5 }}>
            <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ background: p.color }} /><span className="truncate" style={{ color: T.muted }}>{p.name}</span>
            <span className="ml-auto font-bold tabular-nums" style={{ color: T.ink }}>{p.value.toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Gauge({ T, value, label, color, k, sub }: { T: Theme; value: number; label: string; color: string; k: string; sub?: string }) {
  const grown = useGrown(k);
  const v = useCount(value, k);
  return (
    <div className="mx-auto w-full max-w-[220px]">
    <div className="relative">
      <svg viewBox="0 0 120 68" className="w-full">
        <path d="M10 62 A50 50 0 0 1 110 62" fill="none" stroke={T.soft} strokeWidth="11" strokeLinecap="round" />
        <path d="M10 62 A50 50 0 0 1 110 62" fill="none" stroke={color} strokeWidth="11" strokeLinecap="round" pathLength={100} strokeDasharray={`${grown ? value : 0} 100`} style={{ transition: "stroke-dasharray 1s cubic-bezier(.22,1,.36,1)" }} />
        {[0, 25, 50, 75, 100].map((t) => {
          const a = Math.PI * (1 - t / 100);
          return <line key={t} x1={60 + Math.cos(a) * 38} y1={62 - Math.sin(a) * 38} x2={60 + Math.cos(a) * 34} y2={62 - Math.sin(a) * 34} stroke={T.dim} strokeWidth="1" />;
        })}
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <p className="text-[24px] font-extrabold tabular-nums leading-none" style={{ color: T.ink }}>{Math.round(v)}%</p>
        <p className="mt-1 text-[11px]" style={{ color: T.muted }}>{label}</p>
      </div>
    </div>
      {sub ? <p className="mt-2 text-center text-[11px]" style={{ color: T.dim }}>{sub}</p> : null}
    </div>
  );
}

/* ───────────── Heatmap / Treemap / Funnel ───────────── */

export function Heatmap({ T, rows, cols, data, color, fmt = (v) => String(Math.round(v)), colEvery = 3 }: { T: Theme; rows: string[]; cols: string[]; data: number[][]; color: string; fmt?: (v: number) => string; colEvery?: number }) {
  const [hov, setHov] = useState<[number, number] | null>(null);
  const max = Math.max(...data.flat());
  return (
    <div className="relative">
      <div className="grid gap-[3px]" style={{ gridTemplateColumns: `34px repeat(${cols.length}, minmax(0,1fr))` }}>
        {rows.map((r, i) => (
          <div key={r} className="contents">
            <span className="self-center text-[10px]" style={{ color: T.dim }}>{r}</span>
            {data[i].map((v, j) => (
              <div key={j} className="aspect-[1.25] rounded-[3px] transition-transform" onMouseEnter={() => setHov([i, j])} onMouseLeave={() => setHov(null)}
                style={{ background: tint(color, 0.08 + (v / max) * 0.92), transform: hov && hov[0] === i && hov[1] === j ? "scale(1.25)" : "none", outline: hov && hov[0] === i && hov[1] === j ? `2px solid ${T.ink}` : "none" }} />
            ))}
          </div>
        ))}
        <span />
        {cols.map((c, j) => <span key={j} className="text-center text-[9.5px]" style={{ color: T.dim }}>{j % colEvery === 0 ? c : ""}</span>)}
      </div>
      <div className="mt-2 flex items-center justify-between text-[10.5px]" style={{ color: T.dim }}>
        <span>{hov ? <b style={{ color: T.ink }}>{rows[hov[0]]} {cols[hov[1]]} · {fmt(data[hov[0]][hov[1]])}</b> : "Hover a cell"}</span>
        <span className="flex items-center gap-1">Less {[0.1, 0.3, 0.55, 0.8, 1].map((a) => <span key={a} className="h-2.5 w-2.5 rounded-[2px]" style={{ background: tint(color, a) }} />)} More</span>
      </div>
    </div>
  );
}

type TItem = { name: string; value: number; color: string };
function split(items: TItem[], x: number, y: number, w: number, h: number): (TItem & { x: number; y: number; w: number; h: number })[] {
  if (items.length === 1) return [{ ...items[0], x, y, w, h }];
  const total = items.reduce((a, i) => a + i.value, 0);
  let acc = 0, cut = 1;
  for (let i = 0; i < items.length - 1; i++) { acc += items[i].value; if (acc >= total / 2) { cut = i + 1; break; } cut = i + 1; }
  const a = items.slice(0, cut), b = items.slice(cut);
  const fa = a.reduce((s, i) => s + i.value, 0) / total;
  return w >= h
    ? [...split(a, x, y, w * fa, h), ...split(b, x + w * fa, y, w * (1 - fa), h)]
    : [...split(a, x, y, w, h * fa), ...split(b, x, y + h * fa, w, h * (1 - fa))];
}

export function Treemap({ T, items, height = 200, fmt = (v) => v.toLocaleString(), k }: { T: Theme; items: TItem[]; height?: number; fmt?: (v: number) => string; k: string }) {
  const grown = useGrown(k);
  const rects = useMemo(() => split([...items].sort((a, b) => b.value - a.value), 0, 0, 100, 100), [items]);
  const total = items.reduce((a, i) => a + i.value, 0);
  return (
    <div className="relative" style={{ height }}>
      {rects.map((r, i) => (
        <div key={r.name} title={`${r.name}: ${fmt(r.value)}`} className="absolute p-[2px] transition-all duration-700 ease-out" style={{ left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%`, opacity: grown ? 1 : 0, transform: grown ? "scale(1)" : "scale(0.9)", transitionDelay: `${i * 50}ms` }}>
          <div className="group flex h-full w-full flex-col justify-between overflow-hidden rounded-lg p-2 transition-[filter] hover:brightness-110" style={{ background: r.color }}>
            <span className="truncate text-[11.5px] font-bold text-white">{r.name}</span>
            <span className="truncate text-[10.5px] font-medium text-white/85">{fmt(r.value)} · {Math.round((r.value / total) * 100)}%</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Funnel({ T, steps, color, k }: { T: Theme; steps: { label: string; value: number }[]; color: string; k: string }) {
  const grown = useGrown(k);
  const max = steps[0].value;
  return (
    <ul className="space-y-1.5">
      {steps.map((s, i) => (
        <li key={s.label} className="grid grid-cols-[96px_1fr_44px] items-center gap-2 text-[12px]">
          <span className="truncate" style={{ color: T.muted }}>{s.label}</span>
          <div className="flex h-7 justify-center">
            <div className="flex h-full items-center justify-center rounded-md text-[11px] font-bold text-white transition-[width] duration-700 ease-out" style={{ width: grown ? `${(s.value / max) * 100}%` : "8%", background: tint(color, 1 - i * 0.17), transitionDelay: `${i * 80}ms` }}>{s.value.toLocaleString()}</div>
          </div>
          <span className="text-right text-[11px] tabular-nums" style={{ color: T.dim }}>{i ? `${Math.round((s.value / steps[i - 1].value) * 100)}%` : ""}</span>
        </li>
      ))}
    </ul>
  );
}

/* ───────────── Data table ───────────── */

export type Col<R> = { key: keyof R & string; label: string; align?: "right"; render?: (r: R) => ReactNode; sort?: boolean };

export function DataTable<R extends Record<string, unknown>>({ T, rows, cols, pageSize = 6, search, filter, selectable, onBulk, idKey }: {
  T: Theme; rows: R[]; cols: Col<R>[]; pageSize?: number; search?: (keyof R & string)[]; filter?: { key: keyof R & string; options: string[] }; selectable?: boolean; onBulk?: (n: number) => void; idKey: keyof R & string;
}) {
  const [q, setQ] = useState("");
  const [f, setF] = useState("All");
  const [sort, setSort] = useState<{ k: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(0);
  const [sel, setSel] = useState<Set<unknown>>(new Set());
  const list = useMemo(() => {
    let l = rows.filter((r) => (!q || (search ?? []).some((k) => String(r[k]).toLowerCase().includes(q.toLowerCase()))) && (!filter || f === "All" || r[filter.key] === f));
    if (sort) l = [...l].sort((a, b) => { const x = a[sort.k], y = b[sort.k]; return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir; });
    return l;
  }, [rows, q, f, sort, search, filter]);
  const pages = Math.max(1, Math.ceil(list.length / pageSize));
  const p = Math.min(page, pages - 1);
  const shown = list.slice(p * pageSize, p * pageSize + pageSize);
  const allOn = shown.length > 0 && shown.every((r) => sel.has(r[idKey]));
  return (
    <div>
      {search || filter ? (
        <div className="flex flex-wrap items-center gap-2 px-4 pb-3">
          {search ? (
            <label className="flex items-center gap-2 rounded-xl border px-2.5 py-1.5" style={{ borderColor: T.line }}>
              <Search className="h-3.5 w-3.5" style={{ color: T.dim }} />
              <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} placeholder="Search…" aria-label="Search table" className="w-36 bg-transparent text-[12px] outline-none" style={{ color: T.ink }} />
            </label>
          ) : null}
          {filter ? (
            <div className="flex gap-1 rounded-xl p-0.5" style={{ background: T.soft }}>
              {["All", ...filter.options].map((o) => <button key={o} type="button" onClick={() => { setF(o); setPage(0); }} className="rounded-lg px-2.5 py-1 text-[11.5px] font-semibold" style={{ background: f === o ? T.panel : "transparent", color: f === o ? T.ink : T.muted, boxShadow: f === o ? "0 1px 2px rgba(0,0,0,.08)" : "none" }}>{o}</button>)}
            </div>
          ) : null}
          {selectable && sel.size ? (
            <button type="button" onClick={() => { onBulk?.(sel.size); setSel(new Set()); }} className="ml-auto rounded-xl px-3 py-1.5 text-[11.5px] font-bold text-white" style={{ background: T.accent }}>Export {sel.size} selected</button>
          ) : null}
        </div>
      ) : null}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-[12.5px]">
          <thead>
            <tr style={{ background: T.soft }}>
              {selectable ? <th className="w-9 px-4 py-2"><input type="checkbox" aria-label="Select page" checked={allOn} onChange={() => setSel((s) => { const n = new Set(s); shown.forEach((r) => (allOn ? n.delete(r[idKey]) : n.add(r[idKey]))); return n; })} style={{ accentColor: T.accent }} /></th> : null}
              {cols.map((c) => (
                <th key={c.key} className={`whitespace-nowrap px-4 py-2 text-[11px] font-bold uppercase tracking-wide ${c.align === "right" ? "text-right" : ""}`} style={{ color: T.muted }}>
                  {c.sort !== false ? (
                    <button type="button" onClick={() => setSort((s) => (s?.k === c.key ? { k: c.key, dir: s.dir === 1 ? -1 : 1 } : { k: c.key, dir: 1 }))} className="inline-flex items-center gap-1 uppercase">
                      {c.label}<ChevronsUpDown className="h-3 w-3" style={{ color: sort?.k === c.key ? T.accent : T.dim }} />
                    </button>
                  ) : c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={String(r[idKey])} className="border-t transition-colors" style={{ borderColor: T.line, background: sel.has(r[idKey]) ? tint(T.accent, 0.07) : "transparent" }}>
                {selectable ? <td className="px-4 py-2.5"><input type="checkbox" aria-label="Select row" checked={sel.has(r[idKey])} onChange={() => setSel((s) => { const n = new Set(s); if (n.has(r[idKey])) n.delete(r[idKey]); else n.add(r[idKey]); return n; })} style={{ accentColor: T.accent }} /></td> : null}
                {cols.map((c) => <td key={c.key} className={`whitespace-nowrap px-4 py-2.5 ${c.align === "right" ? "text-right tabular-nums" : ""}`} style={{ color: T.ink }}>{c.render ? c.render(r) : String(r[c.key])}</td>)}
              </tr>
            ))}
            {shown.length === 0 ? <tr><td colSpan={cols.length + (selectable ? 1 : 0)} className="px-4 py-8 text-center text-[12px]" style={{ color: T.dim }}>No rows match.</td></tr> : null}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t px-4 py-2.5 text-[11.5px]" style={{ borderColor: T.line, color: T.muted }}>
        <span>{list.length ? `${p * pageSize + 1}–${Math.min(list.length, (p + 1) * pageSize)} of ${list.length}` : "0 rows"}</span>
        <div className="flex items-center gap-1">
          <button type="button" aria-label="Previous page" disabled={p === 0} onClick={() => setPage(p - 1)} className="grid h-7 w-7 place-items-center rounded-lg disabled:opacity-30" style={{ background: T.soft }}><ChevronLeft className="h-3.5 w-3.5" /></button>
          {Array.from({ length: pages }, (_, i) => <button key={i} type="button" onClick={() => setPage(i)} className="h-7 min-w-7 rounded-lg px-2 font-semibold" style={{ background: i === p ? T.accent : "transparent", color: i === p ? "#fff" : T.muted }}>{i + 1}</button>)}
          <button type="button" aria-label="Next page" disabled={p >= pages - 1} onClick={() => setPage(p + 1)} className="grid h-7 w-7 place-items-center rounded-lg disabled:opacity-30" style={{ background: T.soft }}><ChevronRight className="h-3.5 w-3.5" /></button>
        </div>
      </div>
    </div>
  );
}

export function Badge({ color, children }: { color: string; children: ReactNode }) {
  return <span className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-bold" style={{ background: tint(color, 0.14), color }}><span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} />{children}</span>;
}

export function Skeleton({ T }: { T: Theme }) {
  const b = (cls: string) => <div className={`animate-pulse rounded-2xl ${cls}`} style={{ background: T.soft }} />;
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading dashboard">
      <div className="grid grid-cols-4 gap-3">{[0, 1, 2, 3].map((i) => <div key={i}>{b("h-[118px]")}</div>)}</div>
      <div className="grid grid-cols-[2fr_1fr] gap-3">{b("h-[270px]")}{b("h-[270px]")}</div>
    </div>
  );
}
