"use client";

import "@fontsource/ibm-plex-sans/latin-400.css";
import "@fontsource/ibm-plex-sans/latin-500.css";
import "@fontsource/ibm-plex-sans/latin-600.css";
import "@fontsource/ibm-plex-mono/latin-400.css";
import { useEffect, useMemo, useState } from "react";
import { AlertOctagon, AlertTriangle, Bell, ChevronDown, CloudRain, Cpu, Layers, Moon, Pause, Play, Radio, Search, Sun, Wind, Wrench, X, Zap } from "lucide-react";
import { LineChart, Spark, series as gen } from "@/components/products/charts";
import type { DemoProps } from "@/components/demos/kit";

/**
 * Heliograph — a fictional utility-scale solar operations platform (illustrative, sample data).
 * Fleet map → site → array → device, plus analytics with stow-trigger lines and a severity-filtered
 * alert feed. Industrial, light, map-first; IBM Plex for an engineering-tool feel.
 */

const C = {
  bg: "#F3F5F7", panel: "#FFFFFF", ink: "#0E1B24", muted: "#5B6B78", dim: "#8A98A4", line: "#E2E7EC",
  brand: "#0F4C81", sun: "#F5A524", ok: "#0FA58C", warn: "#E58A00", crit: "#D93A3A", stow: "#64748B", sel: "#E8F1FA",
};
const FONT = '"IBM Plex Sans", ui-sans-serif, system-ui, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, monospace';

type Status = "ok" | "warn" | "crit";
type Mode = "track" | "construct" | "qc" | "stow" | "flat" | "east" | "west";
type Site = {
  id: string; name: string; region: string; mw: number; trackers: number; nc: Status[]; wx: number; tempF: number; sky: string; wind: number; gust: number;
  rain: number; status: Status; x: number; y: number; product: string; seed: number; subs: { name: string; msg: string; status: Status; nc: number; wx: number; tc: number }[];
};

const SITES: Site[] = [
  { id: "cedar", name: "Cedar Ridge Solar", region: "Northern Valley · Zone 2", mw: 48.2, trackers: 186, nc: ["ok", "ok"], wx: 4, tempF: 59, sky: "Cloudy", wind: 6.9, gust: 9.3, rain: 0, status: "crit", x: 64, y: 30, product: "H1 single-axis (LTS)", seed: 3,
    subs: [{ name: "Cedar Ridge South", msg: "All good — no issues reported.", status: "ok", nc: 1, wx: 2, tc: 74 }, { name: "Cedar Ridge North", msg: "1 critical alert", status: "crit", nc: 1, wx: 2, tc: 112 }] },
  { id: "willow", name: "Willow Flats", region: "Lake District · Zone 1", mw: 36.5, trackers: 169, nc: ["ok", "ok"], wx: 4, tempF: 54, sky: "Cloudy", wind: 4.1, gust: 7.8, rain: 0, status: "ok", x: 58, y: 22, product: "H1 single-axis (HTS)", seed: 7,
    subs: [{ name: "Willow Flats A", msg: "All good — no issues reported.", status: "ok", nc: 1, wx: 2, tc: 85 }, { name: "Willow Flats B", msg: "All good — no issues reported.", status: "ok", nc: 1, wx: 2, tc: 84 }] },
  { id: "granite", name: "Granite Bay 2", region: "Coastal Plain · Zone 4", mw: 21.8, trackers: 57, nc: ["warn"], wx: 2, tempF: 46, sky: "Showers", wind: 14.2, gust: 26.4, rain: 0.12, status: "warn", x: 78, y: 48, product: "H1 single-axis (HTS)", seed: 11,
    subs: [{ name: "Granite Bay 2", msg: "Wind approaching stow threshold", status: "warn", nc: 1, wx: 2, tc: 57 }] },
  { id: "marsh", name: "Marsh Creek", region: "River Basin · Zone 3", mw: 64.0, trackers: 303, nc: ["ok", "ok", "ok"], wx: 6, tempF: 60, sky: "Showers", wind: 8.4, gust: 12.1, rain: 0.04, status: "ok", x: 44, y: 46, product: "H1 single-axis (LTS)", seed: 17,
    subs: [{ name: "Marsh Creek East", msg: "All good — no issues reported.", status: "ok", nc: 2, wx: 3, tc: 151 }, { name: "Marsh Creek West", msg: "All good — no issues reported.", status: "ok", nc: 1, wx: 3, tc: 152 }] },
  { id: "mesa", name: "High Mesa North", region: "Desert Uplands · Zone 6", mw: 92.4, trackers: 412, nc: ["ok", "ok", "warn"], wx: 6, tempF: 71, sky: "Clear", wind: 5.2, gust: 8.0, rain: 0, status: "warn", x: 22, y: 58, product: "H2 dual-row (LTS)", seed: 23,
    subs: [{ name: "High Mesa N1", msg: "All good — no issues reported.", status: "ok", nc: 2, wx: 3, tc: 210 }, { name: "High Mesa N2", msg: "1 controller reporting low battery", status: "warn", nc: 1, wx: 3, tc: 202 }] },
  { id: "sable", name: "Sable Point", region: "Southern Coast · Zone 5", mw: 28.7, trackers: 285, nc: ["ok", "ok"], wx: 4, tempF: 68, sky: "Clear", wind: 3.4, gust: 6.2, rain: 0, status: "ok", x: 60, y: 78, product: "H1 single-axis (LTS)", seed: 29,
    subs: [{ name: "Sable Point", msg: "All good — no issues reported.", status: "ok", nc: 2, wx: 4, tc: 285 }] },
];

const MODES: { id: Mode; label: string; group: "on" | "off"; icon: typeof Sun }[] = [
  { id: "track", label: "Tracking with backtracking", group: "on", icon: Sun },
  { id: "construct", label: "Construction (flat)", group: "on", icon: Wrench },
  { id: "qc", label: "Remote QC", group: "on", icon: Radio },
  { id: "stow", label: "Stow", group: "off", icon: Wind },
  { id: "flat", label: "Flat", group: "off", icon: Layers },
  { id: "east", label: "Min angle (facing east)", group: "off", icon: Sun },
  { id: "west", label: "Max angle (facing west)", group: "off", icon: Moon },
];

const statusColor = (s: Status) => (s === "ok" ? C.ok : s === "warn" ? C.warn : C.crit);
type View = "fleet" | "site" | "analytics" | "alerts";

export default function Heliograph({ mode, active, tab }: DemoProps) {
  const [view, setView] = useState<View>((tab as View) || "fleet");
  const [siteId, setSiteId] = useState("cedar");
  const site = SITES.find((s) => s.id === siteId)!;
  const [modes, setModes] = useState<Record<string, Mode>>({});
  const siteMode = modes[siteId] ?? "track";
  const compact = mode === "card";

  return (
    <div className="flex h-full flex-col text-[13px]" style={{ background: C.bg, color: C.ink, fontFamily: FONT }}>
      {/* Top bar */}
      <header className="flex items-center gap-4 border-b px-4 py-2.5" style={{ background: C.panel, borderColor: C.line }}>
        <div className="flex items-center gap-2">
          <span className="relative grid h-8 w-8 place-items-center rounded-lg" style={{ background: C.brand }}>
            <Sun className="h-4 w-4" style={{ color: C.sun }} />
          </span>
          <div className="leading-none">
            <p className="text-[15px] font-semibold tracking-tight">Heliograph</p>
            <p className="mt-0.5 text-[10px]" style={{ color: C.dim }}>Solar operations</p>
          </div>
        </div>
        <nav className="ml-2 flex items-center gap-0.5" aria-label="Heliograph">
          {([["fleet", "Fleet map"], ["site", "Site"], ["analytics", "Analytics"], ["alerts", "Alerts"]] as const).map(([id, l]) => (
            <button key={id} type="button" onClick={() => setView(id)} className="relative rounded-md px-3 py-1.5 text-[12.5px] font-medium transition-colors"
              style={{ color: view === id ? C.brand : C.muted, background: view === id ? C.sel : "transparent" }}>
              {l}
              {id === "alerts" ? <span className="ml-1.5 rounded px-1 text-[10px] font-semibold text-white" style={{ background: C.crit }}>3</span> : null}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3">
          {view !== "fleet" ? (
            <label className="flex items-center gap-2 rounded-md border px-2 py-1" style={{ borderColor: C.line }}>
              <span className="text-[10.5px] uppercase tracking-wide" style={{ color: C.dim }}>Site</span>
              <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className="bg-transparent text-[12.5px] font-medium outline-none" style={{ color: C.ink }}>
                {SITES.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </label>
          ) : null}
          <span className="grid h-8 w-8 place-items-center rounded-full text-[11px] font-semibold text-white" style={{ background: "#3B6EA5" }}>OP</span>
        </div>
      </header>

      <div className="min-h-0 flex-1">
        {view === "fleet" ? (
          <Fleet active={active} compact={compact} siteId={siteId} onSelect={setSiteId} onOpen={(id) => { setSiteId(id); setView("site"); }} />
        ) : view === "site" ? (
          <SiteView key={siteId} site={site} mode={siteMode} setMode={(m) => setModes((x) => ({ ...x, [siteId]: m }))} onAnalytics={() => setView("analytics")} />
        ) : view === "analytics" ? (
          <Analytics key={siteId} site={site} />
        ) : (
          <Alerts site={site} />
        )}
      </div>
    </div>
  );
}

/* ───────────── Fleet map ───────────── */

function Fleet({ active, compact, siteId, onSelect, onOpen }: { active: boolean; compact: boolean; siteId: string; onSelect: (id: string) => void; onOpen: (id: string) => void }) {
  const [q, setQ] = useState("");
  const [layer, setLayer] = useState<"irrad" | "wind" | "precip">("precip");
  const [t, setT] = useState(40);
  const [play, setPlay] = useState(true);
  const [hover, setHover] = useState<string | null>(null);
  useEffect(() => {
    if (!play || !active) return;
    const id = window.setInterval(() => setT((v) => (v >= 100 ? 0 : v + 1)), 160);
    return () => window.clearInterval(id);
  }, [play, active]);
  const list = SITES.filter((s) => (s.name + s.region).toLowerCase().includes(q.toLowerCase()));
  const hour = Math.floor((t / 100) * 24);
  const blobs = useMemo(() => (layer === "precip"
    ? [{ x: 70, y: 38, r: 16, c: "#22c55e" }, { x: 80, y: 52, r: 12, c: "#eab308" }, { x: 30, y: 24, r: 10, c: "#22c55e" }]
    : layer === "wind"
      ? [{ x: 76, y: 46, r: 20, c: "#60a5fa" }, { x: 40, y: 30, r: 14, c: "#a78bfa" }]
      : [{ x: 24, y: 58, r: 22, c: "#f97316" }, { x: 58, y: 70, r: 18, c: "#facc15" }, { x: 50, y: 30, r: 12, c: "#fb923c" }]), [layer]);
  const drift = (t / 100) * 18 - 9;
  return (
    <div className={`grid h-full ${compact ? "grid-cols-[280px_1fr]" : "grid-cols-[340px_1fr]"}`}>
      <aside className="flex min-h-0 flex-col border-r" style={{ background: C.panel, borderColor: C.line }}>
        <div className="p-3">
          <label className="flex items-center gap-2 rounded-lg border px-3 py-2" style={{ borderColor: C.line }}>
            <Search className="h-4 w-4" style={{ color: C.dim }} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sites" className="w-full bg-transparent text-[12.5px] outline-none" />
          </label>
          <p className="mt-2 text-[11px]" style={{ color: C.dim }}>{list.length} of {SITES.length} sites · {SITES.reduce((a, s) => a + s.mw, 0).toFixed(0)} MW</p>
        </div>
        <ul className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 pb-3">
          {list.map((s) => {
            const on = s.id === siteId;
            return (
              <li key={s.id}>
                <button type="button" onClick={() => onSelect(s.id)} onDoubleClick={() => onOpen(s.id)} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)}
                  className="w-full rounded-lg border p-3 text-left transition-colors" style={{ borderColor: on ? C.brand : C.line, background: on ? C.sel : C.panel }}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-semibold" style={{ color: C.brand }}>{s.name}</p>
                      <p className="truncate text-[11px]" style={{ color: C.dim }}>{s.region}</p>
                    </div>
                    {s.status !== "ok" ? (s.status === "crit" ? <AlertOctagon className="h-4 w-4 shrink-0" style={{ color: C.crit }} /> : <AlertTriangle className="h-4 w-4 shrink-0" style={{ color: C.warn }} />) : null}
                  </div>
                  <dl className="mt-2 grid grid-cols-3 gap-2 border-t pt-2 text-[10.5px]" style={{ borderColor: C.line }}>
                    <div><dt style={{ color: C.muted }}>Controllers</dt><dd className="mt-1 flex gap-1">{s.nc.map((n, i) => <span key={i} className="h-2.5 w-2.5 rounded-full border-2" style={{ borderColor: statusColor(n) }} />)}</dd></div>
                    <div><dt style={{ color: C.muted }}>Trackers</dt><dd className="font-semibold">{s.trackers}</dd></div>
                    <div><dt style={{ color: C.muted }}>Weather</dt><dd className="font-semibold">{s.tempF}°F {s.sky}</dd></div>
                  </dl>
                </button>
              </li>
            );
          })}
          {list.length === 0 ? <li className="py-8 text-center text-[12px]" style={{ color: C.dim }}>No sites match “{q}”.</li> : null}
        </ul>
      </aside>

      <section className="relative min-h-0 overflow-hidden" style={{ background: "#0B1D2B" }} aria-label="Fleet map">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
          <defs>
            {blobs.map((b, i) => (
              <radialGradient key={i} id={`hb${i}`}><stop offset="0" stopColor={b.c} stopOpacity="0.55" /><stop offset="1" stopColor={b.c} stopOpacity="0" /></radialGradient>
            ))}
          </defs>
          {/* land mass + contours (fictional geography) */}
          <path d="M8 12 C 24 4, 48 8, 66 10 S 94 18, 96 34 S 92 70, 80 86 S 46 98, 28 90 S 4 70, 6 48 S 2 20, 8 12 Z" fill="#17384F" />
          {[0, 1, 2, 3, 4].map((k) => (
            <path key={k} d={`M${14 + k * 3} ${18 + k * 4} C ${30} ${10 + k * 5}, ${60} ${16 + k * 4}, ${88 - k * 3} ${30 + k * 6}`} fill="none" stroke="#2A5470" strokeWidth="0.25" />
          ))}
          <path d="M20 70 C 36 62, 52 74, 70 64" fill="none" stroke="#2F6B8F" strokeWidth="0.6" opacity="0.6" />
          {blobs.map((b, i) => <circle key={i} cx={b.x + drift * (i % 2 ? -0.6 : 1)} cy={b.y + drift * 0.3} r={b.r} fill={`url(#hb${i})`} />)}
        </svg>

        {/* layers */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {([["precip", "Precip", CloudRain], ["wind", "Wind", Wind], ["irrad", "Irradiance", Sun]] as const).map(([id, l, I]) => (
            <button key={id} type="button" onClick={() => setLayer(id)} className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[11.5px] font-medium shadow-sm transition-colors"
              style={{ background: layer === id ? "#fff" : "rgba(255,255,255,0.14)", color: layer === id ? C.ink : "#dbe7f1" }}>
              <I className="h-3.5 w-3.5" /> {l}
            </button>
          ))}
        </div>

        {/* pins */}
        {SITES.map((s) => {
          const on = s.id === siteId || s.id === hover;
          return (
            <button key={s.id} type="button" onClick={() => onSelect(s.id)} onDoubleClick={() => onOpen(s.id)} aria-label={`${s.name}: ${s.status === "ok" ? "healthy" : s.status === "warn" ? "warning" : "critical"}`}
              className="group absolute -translate-x-1/2 -translate-y-full" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
              <span className="relative block">
                {s.status !== "ok" ? <span className="absolute left-1/2 top-[38%] h-8 w-8 -translate-x-1/2 -translate-y-1/2 animate-ping rounded-full" style={{ background: statusColor(s.status), opacity: 0.35 }} /> : null}
                <svg width={on ? 30 : 24} height={on ? 38 : 30} viewBox="0 0 24 30" className="relative drop-shadow transition-all">
                  <path d="M12 0C5.4 0 0 5.2 0 11.7 0 20.5 12 30 12 30s12-9.5 12-18.3C24 5.2 18.6 0 12 0z" fill={statusColor(s.status)} />
                  <circle cx="12" cy="11.5" r="4.2" fill="#fff" />
                </svg>
              </span>
              <span className={`pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-white px-2 py-1 text-[11px] font-medium shadow transition-opacity ${on ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`} style={{ color: C.ink }}>
                {s.name} · {s.mw} MW
              </span>
            </button>
          );
        })}

        {/* selected site card */}
        {(() => {
          const s = SITES.find((x) => x.id === siteId)!;
          return (
            <div className="absolute right-3 top-3 w-[230px] rounded-xl bg-white p-3 shadow-xl">
              <p className="text-[13px] font-semibold" style={{ color: C.brand }}>{s.name}</p>
              <p className="text-[10.5px]" style={{ color: C.dim }}>{s.region}</p>
              <div className="mt-2 grid grid-cols-3 gap-2 text-[10.5px]">
                <div><p style={{ color: C.muted }}>Capacity</p><p className="font-semibold">{s.mw} MW</p></div>
                <div><p style={{ color: C.muted }}>Wind</p><p className="font-semibold">{s.wind} mph</p></div>
                <div><p style={{ color: C.muted }}>Gust</p><p className="font-semibold" style={{ color: s.gust > 25 ? C.warn : C.ink }}>{s.gust} mph</p></div>
              </div>
              <button type="button" onClick={() => onOpen(s.id)} className="mt-3 w-full rounded-md py-1.5 text-[12px] font-semibold text-white" style={{ background: C.brand }}>Open site →</button>
            </div>
          );
        })()}

        {/* timeline */}
        <div className="absolute bottom-3 left-3 flex items-center gap-3 rounded-lg bg-white/95 px-3 py-2 shadow">
          <button type="button" onClick={() => setPlay((p) => !p)} aria-label={play ? "Pause weather loop" : "Play weather loop"} style={{ color: C.brand }}>
            {play ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </button>
          <input type="range" min={0} max={100} value={t} onChange={(e) => { setPlay(false); setT(Number(e.target.value)); }} aria-label="Weather timeline" className="w-40 accent-[#0F4C81]" />
          <span className="font-mono text-[11px]" style={{ fontFamily: MONO, color: C.brand }}>{String(hour).padStart(2, "0")}:00 local</span>
        </div>
      </section>
    </div>
  );
}

/* ───────────── Site ───────────── */

const ROWS_A = 22;
const ROWS_B = 12;

function SiteView({ site, mode, setMode, onAnalytics }: { site: Site; mode: Mode; setMode: (m: Mode) => void; onAnalytics: () => void }) {
  const [menu, setMenu] = useState(false);
  const [pending, setPending] = useState<Mode | null>(null);
  const [sending, setSending] = useState<"idle" | "sending" | "applied">("idle");
  const [row, setRow] = useState<number | null>(null);
  const cur = MODES.find((m) => m.id === mode)!;
  const apply = (m: Mode) => {
    setMenu(false);
    setPending(m);
    setSending("sending");
    window.setTimeout(() => { setMode(m); setSending("applied"); window.setTimeout(() => { setSending("idle"); setPending(null); }, 1400); }, 1300);
  };
  const angle = mode === "track" ? 32 : mode === "east" ? -55 : mode === "west" ? 55 : mode === "stow" ? 50 : 0;
  const faultRows = site.status === "crit" ? [5, 6, 7] : site.status === "warn" ? [14] : [];
  const rowState = (i: number) => (faultRows.includes(i) ? "fault" : mode === "stow" ? "stow" : mode === "track" ? "track" : "fixed");
  const fill = (st: string) => (st === "fault" ? C.crit : st === "stow" ? C.stow : st === "track" ? C.ok : "#3B82F6");

  return (
    <div className="flex h-full min-h-0">
      <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[11px]" style={{ color: C.dim }}>Fleet / {site.region}</p>
            <h2 className="text-[20px] font-semibold tracking-tight">{site.name}</h2>
            <p className="text-[11.5px]" style={{ color: C.muted }}>{site.product} · {site.trackers} trackers · time zone local</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex items-center gap-3 rounded-xl border bg-white px-3 py-2" style={{ borderColor: C.line }}>
              <span className="text-[22px] font-semibold">{site.tempF}°F</span>
              <div className="text-[11px] leading-tight" style={{ color: C.muted }}>
                <p>{site.sky}</p><p>Wind {site.wind} · Gust <b style={{ color: site.gust > 25 ? C.warn : C.ink }}>{site.gust}</b> mph</p><p>Rain {site.rain}″/h</p>
              </div>
            </div>
            <div className="rounded-xl border bg-white px-3 py-2 text-center" style={{ borderColor: C.line }}>
              <p className="text-[16px] font-semibold">{site.mw} MW</p>
              <p className="text-[10.5px]" style={{ color: C.muted }}>50° low-tilt stow</p>
            </div>
            <div className="relative">
              <button type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} className="flex h-full items-center gap-2 rounded-xl border bg-white px-3 py-2 text-[12.5px] font-semibold" style={{ borderColor: C.line, color: mode === "track" ? C.ok : C.brand }}>
                <cur.icon className="h-4 w-4" />
                {sending === "sending" ? <span style={{ color: C.muted }}>Sending to {site.nc.length} controllers…</span> : sending === "applied" ? <span style={{ color: C.ok }}>Applied ✓</span> : cur.label}
                <ChevronDown className={`h-4 w-4 transition-transform ${menu ? "rotate-180" : ""}`} />
              </button>
              {menu ? (
                <div className="absolute right-0 z-20 mt-1 w-[260px] rounded-xl border bg-white p-2 shadow-2xl" style={{ borderColor: C.line }}>
                  {(["on", "off"] as const).map((g) => (
                    <div key={g}>
                      <p className="px-2 pb-1 pt-2 text-[11px] font-semibold">{g === "on" ? "Weather monitoring enabled" : "Weather monitoring disabled"}</p>
                      {MODES.filter((m) => m.group === g).map((m) => (
                        <button key={m.id} type="button" onClick={() => apply(m.id)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12.5px] hover:bg-slate-50" style={{ color: m.id === "qc" ? "#7C3AED" : C.ink }}>
                          <m.icon className="h-4 w-4" style={{ color: C.muted }} /> {m.label} {m.id === mode ? <span className="ml-auto" style={{ color: C.ok }}>✓</span> : null}
                        </button>
                      ))}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>

        <div className="rounded-xl border bg-white" style={{ borderColor: C.line }}>
          <p className="border-b px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider" style={{ borderColor: C.line, color: C.muted }}>Sub-sites</p>
          {site.subs.map((s) => (
            <div key={s.name} className="grid grid-cols-[1.2fr_1.4fr_1.4fr] items-center gap-3 border-b px-4 py-2.5 last:border-0" style={{ borderColor: C.line }}>
              <span className="font-medium">{s.name}</span>
              {s.status === "ok" ? <span style={{ color: C.muted }}>{s.msg}</span> : <span className="w-fit rounded-md px-2 py-0.5 text-[11.5px] font-medium text-white" style={{ background: statusColor(s.status) }}>{s.msg}</span>}
              <span className="text-[11.5px]" style={{ color: C.dim }}>{s.nc} NC / {s.wx} weather stations / {s.tc} trackers</span>
            </div>
          ))}
        </div>

        <div className="rounded-xl border bg-white p-4" style={{ borderColor: C.line }}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: C.muted }}>Array layout · select a row</p>
            <div className="flex gap-3 text-[10.5px]" style={{ color: C.muted }}>
              {[["Tracking", C.ok], ["Fixed angle", "#3B82F6"], ["Stowed", C.stow], ["Fault", C.crit]].map(([l, c]) => <span key={l} className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm" style={{ background: c }} />{l}</span>)}
            </div>
          </div>
          <svg viewBox="0 0 520 170" className="mt-3 w-full">
            {[...Array(ROWS_A + ROWS_B)].map((_, i) => {
              const block = i < ROWS_A ? 0 : 1;
              const j = block ? i - ROWS_A : i;
              const x = block ? 300 + j * 17 : 10 + j * 12.5;
              const h = block ? 70 + j * 2.4 : 90 - j * 1.2;
              const yTop = block ? 20 : 70 - j * 1.6;
              const st = rowState(i);
              const tilt = st === "track" ? angle : st === "stow" ? 50 : st === "fixed" ? angle : 0;
              const on = row === i;
              return (
                <g key={i} onClick={() => setRow(i)} className="cursor-pointer" role="button" aria-label={`Row ${i + 1}`}>
                  <rect x={x} y={yTop} width={block ? 11 : 8.5} height={h} rx="1.5" fill={fill(st)} fillOpacity={pending && sending === "sending" ? 0.35 : 0.85}
                    stroke={on ? C.ink : "transparent"} strokeWidth="1.5" style={{ transition: "fill-opacity .4s" }} />
                  <line x1={x + (block ? 5.5 : 4.25)} x2={x + (block ? 5.5 : 4.25) + Math.sin((tilt * Math.PI) / 180) * 5} y1={yTop + h / 2 - 5} y2={yTop + h / 2 + 5}
                    stroke="#fff" strokeOpacity="0.85" strokeWidth="1.2" style={{ transition: "all .8s cubic-bezier(.22,1,.36,1)" }} />
                </g>
              );
            })}
          </svg>
          <div className="mt-2 flex items-center justify-between text-[11.5px]" style={{ color: C.muted }}>
            <span>Operating mode: <b style={{ color: C.ink }}>{cur.label}</b>{mode === "track" ? ` · target ${angle}°` : ""}</span>
            <button type="button" onClick={onAnalytics} className="font-semibold" style={{ color: C.brand }}>Open analytics →</button>
          </div>
        </div>
      </div>

      {row !== null ? <DeviceDrawer site={site} row={row} state={rowState(row)} angle={angle} onClose={() => setRow(null)} /> : null}
    </div>
  );
}

function DeviceDrawer({ site, row, state, angle, onClose }: { site: Site; row: number; state: string; angle: number; onClose: () => void }) {
  const [ping, setPing] = useState<"idle" | "wait" | number>("idle");
  const id = ((row * 2654435761 + site.seed) >>> 0).toString(16).slice(0, 6);
  const fault = state === "fault";
  const data = gen(24, site.seed + row, fault ? 0 : 20, 30);
  return (
    <aside className="w-[260px] shrink-0 overflow-y-auto border-l bg-white p-4" style={{ borderColor: C.line }}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px]" style={{ color: C.dim }}>Tracker controller</p>
          <p className="text-[16px] font-semibold">Row {row + 1}</p>
          <p className="font-mono text-[11px]" style={{ fontFamily: MONO, color: C.muted }}>TC-{id}</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close device" className="rounded p-1 hover:bg-slate-100"><X className="h-4 w-4" /></button>
      </div>
      <p className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium" style={{ background: fault ? "#FDECEC" : "#E6F6F2", color: fault ? C.crit : C.ok }}>
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: fault ? C.crit : C.ok }} /> {fault ? "Motor fault · not tracking" : "Online · reporting"}
      </p>
      <dl className="mt-4 grid grid-cols-2 gap-3 text-[11.5px]">
        {[
          ["Angle", fault ? "12.0°" : `${angle.toFixed(1)}°`], ["Target", `${angle}°`],
          ["Battery", fault ? "41%" : `${86 + (row % 10)}%`], ["Signal", `${-62 - (row % 14)} dBm`],
          ["Firmware", "8.6"], ["Last report", fault ? "14 min ago" : "4 s ago"],
        ].map(([k, v]) => (
          <div key={k}><dt style={{ color: C.dim }}>{k}</dt><dd className="font-mono font-medium" style={{ fontFamily: MONO, color: k === "Battery" && fault ? C.crit : C.ink }}>{v}</dd></div>
        ))}
      </dl>
      <div className="mt-4 rounded-lg border p-2.5" style={{ borderColor: C.line }}>
        <p className="text-[10.5px]" style={{ color: C.dim }}>Angle · last 24 h</p>
        <Spark data={data} color={fault ? C.crit : C.ok} w={210} h={40} />
      </div>
      <button type="button" onClick={() => { setPing("wait"); window.setTimeout(() => setPing(fault ? -1 : 140 + (row % 60)), 900); }}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border py-2 text-[12px] font-semibold" style={{ borderColor: C.brand, color: C.brand }}>
        <Cpu className="h-4 w-4" />
        {ping === "idle" ? "Ping controller" : ping === "wait" ? "Pinging…" : ping === -1 ? "No reply · open a ticket" : `Reply in ${ping} ms`}
      </button>
    </aside>
  );
}

/* ───────────── Analytics ───────────── */

function Analytics({ site }: { site: Site }) {
  const [metric, setMetric] = useState<"angle" | "wind" | "power">("angle");
  const [period, setPeriod] = useState<"24h" | "7d" | "30d">("24h");
  const [kind, setKind] = useState<"spline" | "line" | "area" | "column">("spline");
  const n = period === "24h" ? 21 : period === "7d" ? 28 : 30;
  const labels = period === "24h" ? Array.from({ length: n }, (_, i) => { const h = 7 + i * 0.5; return `${Math.floor(h) % 12 || 12}:${h % 1 ? "30" : "00"} ${h < 12 ? "AM" : "PM"}`; })
    : Array.from({ length: n }, (_, i) => `D${i + 1}`);
  const angle = useMemo(() => Array.from({ length: n }, (_, i) => {
    if (period !== "24h") return 40 + Math.sin(i / 3 + site.seed) * 6;
    const f = i / (n - 1);
    if (f < 0.04 || f > 0.95) return 0;
    if (f < 0.2) return -f * 250;
    if (f < 0.27) return -50;
    if (f < 0.7) return -50 + ((f - 0.27) / 0.43) * 100;
    if (f < 0.75) return 50;
    return 50 - ((f - 0.75) / 0.2) * 50;
  }), [n, period, site.seed]);
  const gust = useMemo(() => gen(n, site.seed, site.gust, 6).map((v) => Math.max(0, v)), [n, site.seed, site.gust]);
  const avg = gust.map((v) => Math.max(0, v * 0.45));
  const power = angle.map((a, i) => Math.max(0, Math.sin((i / (n - 1)) * Math.PI) * site.mw * (0.82 + Math.cos(i + site.seed) * 0.08)));
  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex rounded-lg border bg-white p-0.5" style={{ borderColor: C.line }}>
          {([["angle", "Tracking behaviour"], ["wind", "Wind"], ["power", "Power"]] as const).map(([id, l]) => (
            <button key={id} type="button" onClick={() => setMetric(id)} className="rounded-md px-3 py-1.5 text-[12px] font-medium" style={{ background: metric === id ? C.brand : "transparent", color: metric === id ? "#fff" : C.muted }}>{l}</button>
          ))}
        </div>
        <div className="flex items-center gap-3 text-[12px]">
          <label className="flex items-center gap-1.5" style={{ color: C.muted }}>Period
            <select value={period} onChange={(e) => setPeriod(e.target.value as typeof period)} className="rounded border bg-white px-1.5 py-1 font-medium" style={{ borderColor: C.line, color: C.ink }}>
              <option value="24h">Last 24 hours</option><option value="7d">Last 7 days</option><option value="30d">Last 30 days</option>
            </select>
          </label>
          <label className="flex items-center gap-1.5" style={{ color: C.muted }}>Chart
            <select value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className="rounded border bg-white px-1.5 py-1 font-medium" style={{ borderColor: C.line, color: C.ink }}>
              <option value="spline">Spline</option><option value="line">Line</option><option value="area">Area</option><option value="column">Column</option>
            </select>
          </label>
        </div>
      </div>
      <div className="rounded-xl border bg-white p-4" style={{ borderColor: C.line }}>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[12px] font-semibold uppercase tracking-wider" style={{ color: C.muted }}>
            {metric === "angle" ? "Network controller behaviour" : metric === "wind" ? "Wind · weather stations" : "Power output"} · {site.name}
          </p>
          <p className="text-[11px]" style={{ color: C.dim }}>{period === "24h" ? "5-minute interval" : "daily mean"}</p>
        </div>
        {metric === "angle" ? (
          <LineChart font={FONT} kind={kind} height={250} labels={labels} min={-75} max={75} yFmt={(v) => `${Math.round(v)}°`}
            bands={period === "24h" ? [{ from: 0, to: 1, color: "rgba(100,116,139,0.18)", label: "Nightly stow" }, { from: 1, to: n - 2, color: "rgba(15,165,140,0.12)", label: "Backtracking" }, { from: n - 2, to: n - 1, color: "rgba(100,116,139,0.18)" }] : []}
            series={[{ name: "Tracker angle", data: angle, color: C.ok }, { name: "Target", data: angle.map((a) => a * 0.98), color: C.brand, dashed: true }]} />
        ) : metric === "wind" ? (
          <LineChart font={FONT} kind={kind} height={250} labels={labels} min={0} max={40} yFmt={(v) => `${Math.round(v)} mph`}
            thresholds={[{ value: 30, label: "Wind gust trigger", color: C.crit }, { value: 20, label: "Average wind trigger", color: C.warn }]}
            series={[{ name: "Gust (60-min max)", data: gust, color: "#3B82F6" }, { name: "Average (1-min)", data: avg, color: "#7C3AED" }]} />
        ) : (
          <LineChart font={FONT} kind={kind === "spline" ? "area" : kind} height={250} labels={labels} min={0} yFmt={(v) => `${v.toFixed(0)} MW`}
            series={[{ name: "Output", data: power, color: C.sun, fill: true }, { name: "Expected", data: power.map((p) => p * 1.06), color: C.brand, dashed: true }]} />
        )}
      </div>
      <div className="grid grid-cols-3 gap-3">
        {[
          { k: "Tracking availability", v: site.status === "crit" ? "97.4%" : "99.6%", c: site.status === "crit" ? C.warn : C.ok },
          { k: "Stow events (period)", v: site.gust > 25 ? "3" : "0", c: C.ink },
          { k: "Energy vs expected", v: site.status === "crit" ? "−3.1%" : "−0.4%", c: site.status === "crit" ? C.crit : C.ok },
        ].map((x) => (
          <div key={x.k} className="rounded-xl border bg-white p-3" style={{ borderColor: C.line }}>
            <p className="text-[11px]" style={{ color: C.muted }}>{x.k}</p>
            <p className="mt-1 text-[20px] font-semibold" style={{ color: x.c }}>{x.v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ───────────── Alerts ───────────── */

type Sev = "critical" | "recommended" | "notice" | "admin";
const SEV: Record<Sev, { label: string; color: string; icon: typeof Bell }> = {
  critical: { label: "Critical", color: C.crit, icon: AlertOctagon },
  recommended: { label: "Recommended", color: C.warn, icon: AlertTriangle },
  notice: { label: "Notice", color: C.brand, icon: Bell },
  admin: { label: "Admin", color: "#7C3AED", icon: Zap },
};

function Alerts({ site }: { site: Site }) {
  const base = useMemo(() => [
    { day: "Today", items: [
      { t: "05:17 PM", sev: "notice" as Sev, title: "Network controller asleep (NC-237e7c)", body: "Scheduled nightly sleep." },
      { t: "11:42 AM", sev: "critical" as Sev, title: `Motor fault on rows 6–8 (${site.name})`, body: "Three trackers stopped tracking. Remain protected against weather events; dispatch recommended." },
      { t: "06:53 AM", sev: "notice" as Sev, title: "Network controller awake (NC-237e7c)", body: "Resumed tracking at sunrise." },
    ] },
    { day: "Yesterday", items: [
      { t: "03:00 AM", sev: "recommended" as Sev, title: "Tracking issue detected (TC-207ba1)", body: "Tracker stopped tracking but remains protected. Action recommended." },
      { t: "01:12 PM", sev: "admin" as Sev, title: "Stow threshold changed to 30 mph gust", body: "Changed by an administrator." },
      { t: "09:30 AM", sev: "notice" as Sev, title: "Firmware 8.6 rollout completed", body: "All controllers on the site updated." },
    ] },
  ], [site.name]);
  const [on, setOn] = useState<Record<Sev, boolean>>({ critical: true, recommended: true, notice: true, admin: true });
  const [q, setQ] = useState("");
  const [resolved, setResolved] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState(false);
  const count = (s: Sev) => base.flatMap((d) => d.items).filter((i) => i.sev === s).length;
  return (
    <div className="grid h-full grid-cols-[1fr_230px] gap-3 overflow-hidden p-4">
      <div className="min-h-0 space-y-3 overflow-y-auto pr-1">
        {base.map((d) => {
          const items = d.items.filter((i) => on[i.sev] && (i.title + i.body).toLowerCase().includes(q.toLowerCase()));
          if (!items.length) return null;
          return (
            <div key={d.day} className="rounded-xl border bg-white" style={{ borderColor: C.line }}>
              <p className="border-b px-4 py-2.5 text-[11.5px] font-semibold uppercase tracking-wider" style={{ borderColor: C.line, color: C.muted }}>{d.day}</p>
              {items.map((i) => {
                const S = SEV[i.sev];
                const k = d.day + i.t;
                const done = resolved.has(k);
                return (
                  <div key={k} className="flex gap-3 border-b px-4 py-3 last:border-0" style={{ borderColor: C.line }}>
                    <span className="w-[64px] shrink-0 font-mono text-[11px]" style={{ fontFamily: MONO, color: C.dim }}>{i.t}</span>
                    <S.icon className="mt-0.5 h-4 w-4 shrink-0" style={{ color: S.color }} />
                    <div className="min-w-0 flex-1">
                      <p className={`font-medium ${done ? "line-through opacity-50" : ""}`}>{i.title}</p>
                      <p className="text-[11.5px]" style={{ color: C.muted }}>{i.body}</p>
                    </div>
                    {i.sev === "critical" || i.sev === "recommended" ? (
                      <button type="button" onClick={() => setResolved((r) => { const n = new Set(r); if (n.has(k)) n.delete(k); else n.add(k); return n; })}
                        className="h-fit shrink-0 rounded-md border px-2 py-1 text-[11px] font-medium" style={{ borderColor: done ? C.ok : C.line, color: done ? C.ok : C.muted }}>{done ? "Resolved ✓" : "Resolve"}</button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
      <aside className="h-fit space-y-3 rounded-xl border bg-white p-4" style={{ borderColor: C.line }}>
        <label className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5" style={{ borderColor: C.line }}>
          <Search className="h-3.5 w-3.5" style={{ color: C.dim }} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search alerts" className="w-full bg-transparent text-[12px] outline-none" />
        </label>
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: C.muted }}>Severity</p>
        {(Object.keys(SEV) as Sev[]).map((s) => {
          const S = SEV[s];
          return (
            <label key={s} className="flex cursor-pointer items-center gap-2.5 text-[12.5px]">
              <input type="checkbox" checked={on[s]} onChange={() => setOn((o) => ({ ...o, [s]: !o[s] }))} className="h-4 w-4 accent-[#0F4C81]" />
              <S.icon className="h-4 w-4" style={{ color: S.color }} /> {S.label}
              <span className="ml-auto text-[11px]" style={{ color: C.dim }}>{count(s)}</span>
            </label>
          );
        })}
        <button type="button" onClick={() => { setToast(true); window.setTimeout(() => setToast(false), 2200); }} className="w-full rounded-lg py-2 text-[12px] font-semibold text-white" style={{ background: C.brand }}>Request support</button>
        {toast ? <p className="rounded-lg px-2 py-1.5 text-[11px]" style={{ background: "#E6F6F2", color: C.ok }}>Ticket opened · on-call engineer notified</p> : null}
      </aside>
    </div>
  );
}
