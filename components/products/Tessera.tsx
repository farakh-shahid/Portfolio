"use client";

import "@fontsource/plus-jakarta-sans/latin-400.css";
import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/plus-jakarta-sans/latin-800.css";
import { useEffect, useMemo, useState } from "react";
import {
  Activity, BarChart3, Bed, Bell, Bot, CalendarDays, Check, Clock, Cpu, DollarSign, Download, Gauge as GaugeIcon, HeartPulse, LayoutGrid, Leaf, ListChecks,
  Menu as MenuIcon, MessagesSquare, Moon, PanelLeft, Search, Settings2, ShieldCheck, Sun, Table2, TriangleAlert, Users, X, Zap,
} from "lucide-react";
import { LineChart, series as gen } from "@/components/products/charts";
import {
  ACCENTS, Badge, Bars, Card, DataTable, Donut, Funnel, Gauge, HBars, Heatmap, Kpi, Legend, Menu, Skeleton, Treemap, makeTheme, tint,
  type AccentId, type Col, type Theme,
} from "@/components/products/tessera/ui";
import type { DemoProps } from "@/components/demos/kit";

/**
 * Tessera — a fictional admin dashboard template (illustrative, sample data).
 * Classic admin layout on purpose: grouped sidebar, top bar, KPI cards, a dense chart grid and data
 * tables, with four domain dashboards, a chart gallery, a tables page and a theme customiser.
 */

const FONT = '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';

type Page = "energy" | "meetings" | "ai" | "hospital" | "charts" | "tables";
type Range = "7d" | "30d" | "90d" | "12m";
const PAGES: { id: Page; label: string; icon: typeof Zap; group: "Dashboards" | "Components"; title: string; sub: string }[] = [
  { id: "energy", label: "Energy", icon: Zap, group: "Dashboards", title: "Energy operations", sub: "Six solar sites · fleet overview" },
  { id: "meetings", label: "Meetings", icon: MessagesSquare, group: "Dashboards", title: "Meeting intelligence", sub: "Workspace activity across four teams" },
  { id: "ai", label: "AI platform", icon: Bot, group: "Dashboards", title: "AI platform", sub: "Usage, latency, cost and approvals" },
  { id: "hospital", label: "Hospital", icon: HeartPulse, group: "Dashboards", title: "Hospital overview", sub: "Aggregate, de-identified figures" },
  { id: "charts", label: "Charts", icon: BarChart3, group: "Components", title: "Chart library", sub: "Every chart type used in the dashboards" },
  { id: "tables", label: "Tables", icon: Table2, group: "Components", title: "Data tables", sub: "Search, filter, sort, paginate, bulk select" },
];

const RANGES: { id: Range; label: string; n: number; scale: number }[] = [
  { id: "7d", label: "7D", n: 7, scale: 1 },
  { id: "30d", label: "30D", n: 30, scale: 4.3 },
  { id: "90d", label: "90D", n: 13, scale: 12.9 },
  { id: "12m", label: "12M", n: 12, scale: 52 },
];
const labelsFor = (r: Range) =>
  r === "7d" ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    : r === "30d" ? Array.from({ length: 30 }, (_, i) => (i < 15 ? `Nov ${i + 16}` : `Dec ${i - 14}`))
    : r === "90d" ? Array.from({ length: 13 }, (_, i) => `W${i + 1}`)
    : ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const k1 = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(2)}M` : v >= 1e4 ? `${(v / 1e3).toFixed(1)}k` : Math.round(v).toLocaleString());
const pct = (v: number) => `${v.toFixed(1)}%`;
const usd = (v: number) => `$${Math.round(v).toLocaleString()}`;

type Ctx = { T: Theme; range: Range; k: string; toast: (m: string) => void };

export default function Tessera({ mode, tab }: DemoProps) {
  const [page, setPage] = useState<Page>((PAGES.find((p) => p.id === tab)?.id as Page) ?? "energy");
  const [range, setRange] = useState<Range>("30d");
  const [dark, setDark] = useState(false);
  const [accent, setAccent] = useState<AccentId>("indigo");
  const [sidebar, setSidebar] = useState<"light" | "dark" | "brand">("light");
  const [collapsed, setCollapsed] = useState(mode === "card");
  const [loading, setLoading] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [bell, setBell] = useState(false);
  const [unread, setUnread] = useState(3);
  const [q, setQ] = useState("");
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const T = useMemo(() => makeTheme(dark, accent), [dark, accent]);
  const k = `${page}-${range}-${accent}`;
  const meta = PAGES.find((p) => p.id === page)!;

  const toast = (m: string) => { setToastMsg(m); window.setTimeout(() => setToastMsg((x) => (x === m ? null : x)), 2200); };
  const go = (p: Page) => { if (p === page) return; setLoading(true); setPage(p); setQ(""); };
  const pickRange = (r: Range) => { if (r === range) return; setLoading(true); setRange(r); };
  useEffect(() => { if (!loading) return; const id = window.setTimeout(() => setLoading(false), 420); return () => window.clearTimeout(id); }, [loading, k]);

  const sb = sidebar === "dark" ? { bg: "#111427", ink: "#E8EAF4", muted: "#8B91AC", active: tint(T.accent, 0.22), line: "#22263D" }
    : sidebar === "brand" ? { bg: T.accent, ink: "#fff", muted: "rgba(255,255,255,0.72)", active: "rgba(255,255,255,0.2)", line: "rgba(255,255,255,0.18)" }
    : { bg: T.panel, ink: T.ink, muted: T.muted, active: tint(T.accent, T.dark ? 0.2 : 0.1), line: T.line };
  const ctx: Ctx = { T, range, k, toast };
  const matches = q.trim() ? PAGES.filter((p) => (p.label + p.title).toLowerCase().includes(q.toLowerCase())) : [];

  return (
    <div className="relative flex h-full text-[13px]" style={{ background: T.bg, color: T.ink, fontFamily: FONT }}>
      {/* Sidebar */}
      <aside className="flex shrink-0 flex-col border-r transition-[width] duration-300" style={{ width: collapsed ? 64 : 212, background: sb.bg, borderColor: sb.line }}>
        <div className="flex h-[58px] items-center gap-2.5 px-4">
          <span className="grid h-8 w-8 shrink-0 grid-cols-2 gap-[3px] rounded-lg p-[5px]" style={{ background: sidebar === "brand" ? "rgba(255,255,255,0.18)" : tint(T.accent, 0.12) }} aria-hidden="true">
            {[sidebar === "brand" ? "#fff" : T.accent, "#F59E0B", "#38BDF8", sidebar === "brand" ? "rgba(255,255,255,0.6)" : tint(T.accent, 0.5)].map((c, i) => <span key={i} className="rounded-[2px]" style={{ background: c }} />)}
          </span>
          {!collapsed ? <span className="text-[16px] font-extrabold tracking-tight" style={{ color: sb.ink }}>Tessera<span className="ml-1 text-[10px] font-semibold" style={{ color: sb.muted }}>admin</span></span> : null}
        </div>
        <nav className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-3" aria-label="Tessera">
          {(["Dashboards", "Components"] as const).map((g) => (
            <div key={g} className="mt-3">
              {!collapsed ? <p className="px-2.5 pb-1.5 text-[10px] font-bold uppercase tracking-[0.12em]" style={{ color: sb.muted }}>{g}</p> : <div className="mx-auto mb-2 h-px w-6" style={{ background: sb.line }} />}
              {PAGES.filter((p) => p.group === g).map((p) => (
                <button key={p.id} type="button" onClick={() => go(p.id)} title={collapsed ? p.label : undefined} aria-current={page === p.id ? "page" : undefined}
                  className={`relative mb-0.5 flex w-full items-center gap-2.5 rounded-xl py-2 text-[12.5px] font-semibold transition-colors ${collapsed ? "justify-center px-0" : "px-2.5"}`}
                  style={{ background: page === p.id ? sb.active : "transparent", color: page === p.id ? (sidebar === "light" ? T.accent : "#fff") : sb.muted }}>
                  {page === p.id && sidebar === "light" ? <span className="absolute -left-2.5 top-1.5 h-6 w-1 rounded-r" style={{ background: T.accent }} /> : null}
                  <p.icon className="h-[17px] w-[17px] shrink-0" />{!collapsed ? p.label : null}
                </button>
              ))}
            </div>
          ))}
        </nav>
        {!collapsed ? (
          <div className="m-3 rounded-2xl p-3" style={{ background: sidebar === "light" ? tint(T.accent, 0.08) : "rgba(255,255,255,0.08)" }}>
            <p className="text-[12px] font-bold" style={{ color: sb.ink }}>Make it yours</p>
            <p className="mt-0.5 text-[11px]" style={{ color: sb.muted }}>Accent, mode and sidebar style.</p>
            <button type="button" onClick={() => setDrawer(true)} className="mt-2 w-full rounded-lg py-1.5 text-[11.5px] font-bold" style={{ background: sidebar === "brand" ? "#fff" : T.accent, color: sidebar === "brand" ? T.accent : "#fff" }}>Customise</button>
          </div>
        ) : null}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="relative z-20 flex h-[58px] shrink-0 items-center gap-3 border-b px-4" style={{ background: T.panel, borderColor: T.line }}>
          <button type="button" aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} onClick={() => setCollapsed((c) => !c)} className="grid h-8 w-8 place-items-center rounded-lg" style={{ color: T.muted, background: T.soft }}>
            {collapsed ? <MenuIcon className="h-4 w-4" /> : <PanelLeft className="h-4 w-4" />}
          </button>
          <div className="relative">
            <label className="flex w-[220px] items-center gap-2 rounded-xl px-3 py-1.5" style={{ background: T.soft }}>
              <Search className="h-3.5 w-3.5" style={{ color: T.dim }} />
              <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && matches[0]) go(matches[0].id); }} placeholder="Search pages…" aria-label="Search pages" className="w-full bg-transparent text-[12px] outline-none" style={{ color: T.ink }} />
              <kbd className="rounded px-1 text-[10px]" style={{ background: T.panel, color: T.dim }}>⌘K</kbd>
            </label>
            {matches.length ? (
              <ul className="absolute left-0 top-full mt-1 w-full rounded-xl border p-1 shadow-xl" style={{ background: T.panel, borderColor: T.line }}>
                {matches.map((m) => <li key={m.id}><button type="button" onClick={() => go(m.id)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[12px]" style={{ color: T.ink }}><m.icon className="h-3.5 w-3.5" style={{ color: T.accent }} />{m.title}</button></li>)}
              </ul>
            ) : null}
          </div>
          <div className="ml-auto flex items-center gap-1.5">
            <button type="button" aria-label={dark ? "Light mode" : "Dark mode"} onClick={() => setDark((d) => !d)} className="grid h-8 w-8 place-items-center rounded-lg" style={{ color: T.muted, background: T.soft }}>{dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}</button>
            <div className="relative">
              <button type="button" aria-label="Notifications" aria-expanded={bell} onClick={() => setBell((b) => !b)} className="relative grid h-8 w-8 place-items-center rounded-lg" style={{ color: T.muted, background: T.soft }}>
                <Bell className="h-4 w-4" />{unread ? <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[9px] font-bold text-white" style={{ background: "#F43F5E" }}>{unread}</span> : null}
              </button>
              {bell ? (
                <div className="absolute right-0 mt-1.5 w-[270px] rounded-2xl border shadow-2xl" style={{ background: T.panel, borderColor: T.line }}>
                  <div className="flex items-center justify-between border-b px-3.5 py-2.5" style={{ borderColor: T.line }}>
                    <p className="text-[12.5px] font-bold">Notifications</p>
                    <button type="button" onClick={() => setUnread(0)} className="text-[11px] font-semibold" style={{ color: T.accent }}>Mark all read</button>
                  </div>
                  {[[TriangleAlert, "#F43F5E", "Inverter offline at Granite Bay", "4 min ago"], [ListChecks, "#F59E0B", "12 action items due today", "1 h ago"], [ShieldCheck, "#22C55E", "Weekly access review completed", "3 h ago"], [Download, T.accent, "November report is ready", "Yesterday"]].map(([I, c, t, w], i) => {
                    const Ic = I as typeof Bell;
                    return (
                      <div key={i} className="flex gap-2.5 px-3.5 py-2.5" style={{ background: i < unread ? tint(T.accent, 0.05) : "transparent" }}>
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg" style={{ background: tint(c as string, 0.14), color: c as string }}><Ic className="h-3.5 w-3.5" /></span>
                        <div><p className="text-[12px] font-semibold leading-snug">{t as string}</p><p className="text-[10.5px]" style={{ color: T.dim }}>{w as string}</p></div>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>
            <button type="button" aria-label="Customise" onClick={() => setDrawer(true)} className="grid h-8 w-8 place-items-center rounded-lg" style={{ color: T.muted, background: T.soft }}><Settings2 className="h-4 w-4" /></button>
            <div className="ml-1.5 flex items-center gap-2 border-l pl-3" style={{ borderColor: T.line }}>
              <span className="grid h-8 w-8 place-items-center rounded-full text-[11px] font-bold text-white" style={{ background: `linear-gradient(135deg, ${T.accent}, #F59E0B)` }}>NK</span>
              <div className="leading-tight"><p className="text-[12px] font-bold">Nadia Karim</p><p className="text-[10.5px]" style={{ color: T.dim }}>Workspace admin</p></div>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="min-h-0 flex-1 overflow-y-auto p-4" onClick={() => bell && setBell(false)}>
          <div className="mb-3.5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px]" style={{ color: T.dim }}>Tessera / {meta.group} / <span style={{ color: T.muted }}>{meta.label}</span></p>
              <h2 className="text-[19px] font-extrabold tracking-tight">{meta.title}</h2>
              <p className="text-[11.5px]" style={{ color: T.muted }}>{meta.sub}</p>
            </div>
            {meta.group === "Dashboards" ? (
              <div className="flex items-center gap-2">
                <div className="flex rounded-xl border p-0.5" style={{ borderColor: T.line, background: T.panel }} role="group" aria-label="Date range">
                  {RANGES.map((r) => <button key={r.id} type="button" onClick={() => pickRange(r.id)} aria-pressed={range === r.id} className="rounded-lg px-2.5 py-1 text-[11.5px] font-bold" style={{ background: range === r.id ? T.accent : "transparent", color: range === r.id ? "#fff" : T.muted }}>{r.label}</button>)}
                </div>
                <button type="button" onClick={() => toast(`${meta.title} report exported (sample)`)} className="flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11.5px] font-bold" style={{ borderColor: T.line, background: T.panel, color: T.ink }}><Download className="h-3.5 w-3.5" /> Export</button>
              </div>
            ) : null}
          </div>
          {loading ? <Skeleton T={T} /> : (
            <div key={k} className="tess-in">
              {page === "energy" ? <Energy {...ctx} /> : page === "meetings" ? <Meetings {...ctx} /> : page === "ai" ? <AiOps {...ctx} /> : page === "hospital" ? <Hospital {...ctx} /> : page === "charts" ? <Gallery {...ctx} /> : <Tables {...ctx} />}
            </div>
          )}
          <p className="mt-4 text-center text-[10.5px]" style={{ color: T.dim }}>Tessera is a fictional template · all figures are sample data</p>
        </main>
      </div>

      {/* Customiser drawer */}
      {drawer ? (
        <div className="absolute inset-0 z-40 flex justify-end" style={{ background: "rgba(10,12,25,0.35)" }} onClick={() => setDrawer(false)}>
          <div className="h-full w-[260px] overflow-y-auto p-4 shadow-2xl" style={{ background: T.panel }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Customise">
            <div className="flex items-center justify-between"><p className="text-[14px] font-extrabold">Customise</p><button type="button" aria-label="Close" onClick={() => setDrawer(false)} style={{ color: T.muted }}><X className="h-4 w-4" /></button></div>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-wider" style={{ color: T.dim }}>Accent</p>
            <div className="mt-2 flex gap-2">
              {(Object.keys(ACCENTS) as AccentId[]).map((a) => (
                <button key={a} type="button" aria-label={a} aria-pressed={accent === a} onClick={() => setAccent(a)} className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: ACCENTS[a], boxShadow: accent === a ? `0 0 0 3px ${T.panel}, 0 0 0 5px ${ACCENTS[a]}` : "none" }}>
                  {accent === a ? <Check className="h-4 w-4 text-white" /> : null}
                </button>
              ))}
            </div>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-wider" style={{ color: T.dim }}>Mode</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[false, true].map((d) => <button key={String(d)} type="button" onClick={() => setDark(d)} className="flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[12px] font-bold" style={{ borderColor: dark === d ? T.accent : T.line, color: dark === d ? T.accent : T.muted }}>{d ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}{d ? "Dark" : "Light"}</button>)}
            </div>
            <p className="mt-5 text-[11px] font-bold uppercase tracking-wider" style={{ color: T.dim }}>Sidebar</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(["light", "dark", "brand"] as const).map((s) => (
                <button key={s} type="button" onClick={() => setSidebar(s)} className="rounded-xl border p-1.5 text-[11px] font-bold capitalize" style={{ borderColor: sidebar === s ? T.accent : T.line, color: sidebar === s ? T.accent : T.muted }}>
                  <span className="mb-1 flex h-8 overflow-hidden rounded-md border" style={{ borderColor: T.line }}><span className="w-1/3" style={{ background: s === "light" ? "#fff" : s === "dark" ? "#111427" : T.accent }} /><span className="flex-1" style={{ background: T.bg }} /></span>{s}
                </button>
              ))}
            </div>
            <label className="mt-5 flex items-center justify-between text-[12px] font-semibold">Collapsed sidebar
              <input type="checkbox" checked={collapsed} onChange={() => setCollapsed((c) => !c)} style={{ accentColor: T.accent }} className="h-4 w-4" />
            </label>
            <button type="button" onClick={() => { setAccent("indigo"); setDark(false); setSidebar("light"); setCollapsed(false); }} className="mt-6 w-full rounded-xl border py-2 text-[12px] font-bold" style={{ borderColor: T.line, color: T.muted }}>Reset to default</button>
          </div>
        </div>
      ) : null}

      {toastMsg ? (
        <div role="status" className="absolute bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-xl px-3.5 py-2 text-[12px] font-semibold text-white shadow-2xl" style={{ background: "#1D2134" }}>
          <Check className="h-4 w-4" style={{ color: "#22C55E" }} />{toastMsg}
        </div>
      ) : null}
      <style>{`.tess-in > * { animation: tess-rise .55s cubic-bezier(.22,1,.36,1) both; } .tess-in > *:nth-child(2) { animation-delay: .06s } .tess-in > *:nth-child(3) { animation-delay: .12s } .tess-in > *:nth-child(4) { animation-delay: .18s }
@keyframes tess-rise { from { opacity: 0; transform: translateY(10px) } to { opacity: 1; transform: none } } @media (prefers-reduced-motion: reduce) { .tess-in > * { animation: none } }`}</style>
    </div>
  );
}

/* ───────────── shared ───────────── */

function useSeries(range: Range, seed: number, base: number, amp: number, drift = 0) {
  const r = RANGES.find((x) => x.id === range)!;
  return useMemo(() => gen(r.n, seed + r.n, base, amp, drift).map((v) => Math.max(0, v)), [r.n, seed, base, amp, drift]);
}
const scaleOf = (r: Range) => RANGES.find((x) => x.id === r)!.scale;
const menu = (toast: (m: string) => void, what: string) => [
  { label: "Export CSV", onClick: () => toast(`${what} exported as CSV (sample)`) },
  { label: "Download PNG", onClick: () => toast(`${what} saved as PNG (sample)`) },
  { label: "Refresh", onClick: () => toast(`${what} refreshed`) },
];
function useOff() {
  const [off, setOff] = useState<Set<string>>(new Set());
  return [off, (n: string) => setOff((s) => { const x = new Set(s); if (x.has(n)) x.delete(n); else x.add(n); return x; })] as const;
}
const lineColors = (T: Theme) => ({ grid: T.line, axis: T.dim, tooltipBg: T.dark ? "#0B0E1A" : "#1D2134", tooltipFg: "#fff", font: FONT });
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}h`);

/* ───────────── Energy ───────────── */

function Energy({ T, range, k, toast }: Ctx) {
  const s = scaleOf(range);
  const labels = labelsFor(range);
  const gen1 = useSeries(range, 3, 180, 50, 0.6);
  const fc = gen1.map((v, i) => v * (1.02 + Math.sin(i) * 0.04));
  const [off, toggle] = useOff();
  const heat = useMemo(() => DAYS.map((_, d) => HOURS.map((_, h) => (h < 6 || h > 19 ? 0 : Math.sin(((h - 6) / 13) * Math.PI) * (70 + ((d * 7 + h * 3) % 30)) * (d === 2 ? 0.6 : 1)))), []);
  const sites: { id: string; site: string; region: string; mw: number; out: number; avail: number; status: string }[] = [
    { id: "s1", site: "High Mesa North", region: "Desert Uplands", mw: 92.4, out: 412, avail: 99.4, status: "Online" },
    { id: "s2", site: "Marsh Creek", region: "River Basin", mw: 64.0, out: 281, avail: 99.6, status: "Online" },
    { id: "s3", site: "Cedar Ridge Solar", region: "Northern Valley", mw: 48.2, out: 188, avail: 97.4, status: "Alert" },
    { id: "s4", site: "Willow Flats", region: "Lake District", mw: 36.5, out: 152, avail: 99.8, status: "Online" },
    { id: "s5", site: "Sable Point", region: "Southern Coast", mw: 28.7, out: 131, avail: 99.1, status: "Online" },
    { id: "s6", site: "Granite Bay 2", region: "Coastal Plain", mw: 21.8, out: 64, avail: 95.2, status: "Stowed" },
  ];
  const st = (v: string) => (v === "Online" ? "#22C55E" : v === "Alert" ? "#F43F5E" : "#F59E0B");
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-3">
        <Kpi T={T} k={k} icon={Zap} label="Energy produced" value={1284 * s} fmt={(v) => `${k1(v)} MWh`} delta={6.2} color={T.pal[0]} spark={gen1.slice(-10)} />
        <Kpi T={T} k={k} icon={Activity} label="Fleet availability" value={99.2} fmt={pct} delta={0.4} color="#22C55E" spark={gen(10, 5, 99, 1)} />
        <Kpi T={T} k={k} icon={TriangleAlert} label="Open alerts" value={7} fmt={(v) => Math.round(v).toString()} delta={-22.0} color="#F43F5E" spark={gen(10, 8, 9, 4)} />
        <Kpi T={T} k={k} icon={Leaf} label="CO₂ avoided" value={912 * s} fmt={(v) => `${k1(v)} t`} delta={5.8} color={T.pal[1]} spark={gen(10, 11, 30, 8, 1)} />
      </div>
      <div className="grid grid-cols-[1.9fr_1fr] gap-3">
        <Card T={T} title="Generation vs forecast" sub="MWh per period · all sites" action={<div className="flex items-center gap-2"><Legend T={T} items={[{ name: "Actual", color: T.pal[0] }, { name: "Forecast", color: T.pal[2] }]} off={off} toggle={toggle} /><Menu T={T} items={menu(toast, "Generation")} /></div>}>
{off.size === 2 ? <p className="grid h-[210px] place-items-center text-[12px]" style={{ color: T.dim }}>All series hidden — click a legend item.</p> : (
          <LineChart {...lineColors(T)} kind="area" height={210} labels={labels} min={0} yFmt={(v) => k1(v)}
            series={[...(off.has("Actual") ? [] : [{ name: "Actual", data: gen1, color: T.pal[0], fill: true }]), ...(off.has("Forecast") ? [] : [{ name: "Forecast", data: fc, color: T.pal[2], dashed: true }])]} />)}
        </Card>
        <Card T={T} title="Performance ratio" sub="Actual vs expected energy" action={<Menu T={T} items={menu(toast, "Performance ratio")} />}>
          <Gauge T={T} k={k} value={86} label="Fleet PR" color={T.pal[0]} />
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[["Best", "91%", "#22C55E"], ["Median", "86%", T.ink], ["Worst", "74%", "#F43F5E"]].map(([l, v, c]) => <div key={l} className="rounded-xl py-1.5" style={{ background: T.soft }}><p className="text-[10.5px]" style={{ color: T.dim }}>{l}</p><p className="text-[14px] font-extrabold" style={{ color: c }}>{v}</p></div>)}
          </div>
        </Card>
      </div>
      <div className="grid grid-cols-[1.35fr_1fr_1fr] gap-3">
        <Card T={T} title="Generation by hour" sub="Typical week · MWh"><Heatmap T={T} rows={DAYS} cols={HOURS} data={heat} color={T.pal[0]} colEvery={4} fmt={(v) => `${Math.round(v)} MWh`} /></Card>
        <Card T={T} title="Output by site" sub="MWh today"><HBars T={T} k={k} rows={sites.map((x, i) => ({ label: x.site, value: x.out, color: T.pal[i % T.pal.length] }))} /></Card>
        <Card T={T} title="Alerts by severity" sub="Open + resolved this period"><Donut T={T} k={k} size={120} parts={[{ name: "Critical", value: 6, color: "#F43F5E" }, { name: "Recommended", value: 14, color: "#F59E0B" }, { name: "Notice", value: 31, color: T.pal[0] }, { name: "Admin", value: 9, color: "#94A3B8" }]} /></Card>
      </div>
      <Card T={T} title="Sites" sub="Click a header to sort" pad={false} action={<Menu T={T} items={menu(toast, "Sites")} />}>
        <div className="pt-3"><DataTable T={T} idKey="id" rows={sites} pageSize={6} cols={[
          { key: "site", label: "Site", render: (r) => <span className="font-bold">{r.site}</span> },
          { key: "region", label: "Region", render: (r) => <span style={{ color: T.muted }}>{r.region}</span> },
          { key: "mw", label: "Capacity", align: "right", render: (r) => `${r.mw} MW` },
          { key: "out", label: "Today", align: "right", render: (r) => `${r.out} MWh` },
          { key: "avail", label: "Availability", align: "right", render: (r) => <span style={{ color: r.avail < 97 ? "#E11D48" : T.ink }}>{r.avail}%</span> },
          { key: "status", label: "Status", render: (r) => <Badge color={st(r.status)}>{r.status}</Badge> },
        ] as Col<(typeof sites)[number]>[]} /></div>
      </Card>
    </div>
  );
}

/* ───────────── Meetings ───────────── */

function Meetings({ T, range, k, toast }: Ctx) {
  const s = scaleOf(range);
  const labels = labelsFor(range);
  const teams = ["Product", "Engineering", "Sales", "Support"];
  const data = teams.map((_, i) => gen(labels.length, 20 + i * 7 + labels.length, 10 - i * 1.5, 4).map((v) => Math.max(1, v)));
  const [off, toggle] = useOff();
  const meetings: { id: string; title: string; team: string; date: string; mins: number; actions: number; status: string }[] = [
    { id: "m1", title: "Q3 launch readiness — Atlas", team: "Product", date: "Dec 15", mins: 31, actions: 3, status: "Summarised" },
    { id: "m2", title: "Northwind billing escalation", team: "Support", date: "Dec 14", mins: 22, actions: 3, status: "Summarised" },
    { id: "m3", title: "Weekly design critique", team: "Product", date: "Dec 14", mins: 40, actions: 1, status: "Summarised" },
    { id: "m4", title: "Pipeline review — EMEA", team: "Sales", date: "Dec 13", mins: 45, actions: 6, status: "Processing" },
    { id: "m5", title: "Incident retro: ingest backlog", team: "Engineering", date: "Dec 12", mins: 35, actions: 4, status: "Summarised" },
    { id: "m6", title: "Sprint planning 49", team: "Engineering", date: "Dec 11", mins: 55, actions: 9, status: "Summarised" },
    { id: "m7", title: "Renewal call — Cobalt", team: "Sales", date: "Dec 11", mins: 28, actions: 2, status: "Failed" },
  ];
  const stc = (v: string) => (v === "Summarised" ? "#22C55E" : v === "Processing" ? T.pal[0] : "#F43F5E");
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-3">
        <Kpi T={T} k={k} icon={CalendarDays} label="Meetings captured" value={96 * s} fmt={k1} delta={8.4} color={T.pal[0]} spark={gen(10, 2, 14, 4, 0.5)} />
        <Kpi T={T} k={k} icon={Clock} label="Hours in meetings" value={74 * s} fmt={(v) => `${k1(v)} h`} delta={-4.1} color={T.pal[1]} spark={gen(10, 3, 12, 3, -0.2)} />
        <Kpi T={T} k={k} icon={ListChecks} label="Action items" value={243 * s} fmt={k1} delta={11.9} color={T.pal[2]} spark={gen(10, 4, 30, 8, 1)} />
        <Kpi T={T} k={k} icon={Check} label="Meetings with a decision" value={71} fmt={pct} delta={3.2} color="#22C55E" spark={gen(10, 6, 70, 5, 0.4)} />
      </div>
      <div className="grid grid-cols-[1.9fr_1fr] gap-3">
        <Card T={T} title="Meetings by team" sub="Stacked · per period" action={<div className="flex items-center gap-2"><Legend T={T} items={teams.map((t, i) => ({ name: t, color: T.pal[i] }))} off={off} toggle={toggle} /><Menu T={T} items={menu(toast, "Meetings by team")} /></div>}>
          <Bars T={T} k={k + off.size} stacked height={215} labels={labels} series={teams.map((t, i) => ({ name: t, color: T.pal[i], data: data[i] })).filter((x) => !off.has(x.name))} />
        </Card>
        <Card T={T} title="What the AI extracted" sub="Insights by type"><Donut T={T} k={k} size={128} parts={[{ name: "Action items", value: Math.round(243 * s), color: T.pal[0] }, { name: "Decisions", value: Math.round(88 * s), color: T.pal[1] }, { name: "Risks", value: Math.round(41 * s), color: "#F43F5E" }, { name: "Open questions", value: Math.round(66 * s), color: T.pal[3] }]} /></Card>
      </div>
      <div className="grid grid-cols-[1fr_1fr_1.1fr] gap-3">
        <Card T={T} title="Action item follow-through" sub="Created → done"><Funnel T={T} k={k} color={T.pal[0]} steps={[{ label: "Created", value: Math.round(243 * s) }, { label: "Owner assigned", value: Math.round(221 * s) }, { label: "In progress", value: Math.round(176 * s) }, { label: "Done on time", value: Math.round(132 * s) }]} /></Card>
        <Card T={T} title="Talk time by role" sub="Share of speaking time"><HBars T={T} k={k} fmt={(v) => `${v}%`} max={100} rows={[{ label: "Managers", value: 38, color: T.pal[0] }, { label: "Engineers", value: 27, color: T.pal[1] }, { label: "Designers", value: 14, color: T.pal[2] }, { label: "Customers", value: 21, color: T.pal[3] }]} /></Card>
        <Card T={T} title="Busiest meeting hours" sub="Meetings started"><Heatmap T={T} rows={DAYS.slice(0, 5)} cols={HOURS.slice(8, 19)} colEvery={2} color={T.pal[0]} data={DAYS.slice(0, 5).map((_, d) => HOURS.slice(8, 19).map((_, h) => (h === 4 ? 2 : 6 + ((d * 5 + h * 7) % 14) - (h > 8 ? 5 : 0))))} /></Card>
      </div>
      <Card T={T} title="Recent meetings" pad={false} action={<Menu T={T} items={menu(toast, "Recent meetings")} />}>
        <div className="pt-3"><DataTable T={T} idKey="id" rows={meetings} pageSize={5} search={["title", "team"]} filter={{ key: "team", options: teams }} cols={[
          { key: "title", label: "Meeting", render: (r) => <span className="font-bold">{r.title}</span> },
          { key: "team", label: "Team" }, { key: "date", label: "Date" },
          { key: "mins", label: "Length", align: "right", render: (r) => `${r.mins} min` },
          { key: "actions", label: "Actions", align: "right" },
          { key: "status", label: "AI notes", render: (r) => <Badge color={stc(r.status)}>{r.status}</Badge> },
        ] as Col<(typeof meetings)[number]>[]} /></div>
      </Card>
    </div>
  );
}

/* ───────────── AI platform ───────────── */

function AiOps({ T, range, k, toast }: Ctx) {
  const s = scaleOf(range);
  const labels = labelsFor(range);
  const p50 = useSeries(range, 41, 0.9, 0.2);
  const p95 = p50.map((v, i) => v * 1.9 + (i % 5 === 3 ? 0.6 : 0));
  const models = ["Large", "Fast", "Embedding"];
  const cost = models.map((_, i) => gen(labels.length, 50 + i * 9 + labels.length, [70, 30, 8][i], [20, 8, 2][i]).map((v) => Math.max(1, v)));
  const [off, toggle] = useOff();
  const [queue, setQueue] = useState([
    { id: "a1", what: "Create vendor “Orion Freight Ltd”", tenant: "Acme Logistics", tool: "erp.vendor.create", risk: "Medium", age: "4 min" },
    { id: "a2", what: "Reschedule 3 tasks on Line 4", tenant: "Northwind", tool: "schedule.update", risk: "Low", age: "12 min" },
    { id: "a3", what: "Email 18 suppliers a terms update", tenant: "Kestrel Mfg", tool: "email.send", risk: "High", age: "26 min" },
  ]);
  const decide = (id: string, ok: boolean) => { setQueue((q) => q.filter((x) => x.id !== id)); toast(ok ? "Approved — the agent continues" : "Rejected — nothing was written"); };
  const rc = (r: string) => (r === "High" ? "#F43F5E" : r === "Medium" ? "#F59E0B" : "#22C55E");
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-3">
        <Kpi T={T} k={k} icon={Cpu} label="AI requests" value={0.56e6 * s} fmt={k1} delta={14.2} color={T.pal[0]} spark={gen(10, 7, 40, 8, 1.2)} />
        <Kpi T={T} k={k} icon={GaugeIcon} label="p95 latency" value={1.8} fmt={(v) => `${v.toFixed(2)} s`} delta={-9.5} color={T.pal[1]} spark={gen(10, 9, 2, 0.4, -0.05)} />
        <Kpi T={T} k={k} icon={DollarSign} label="Model spend" value={740 * s} fmt={usd} delta={4.7} color={T.pal[2]} spark={gen(10, 13, 70, 12, 0.6)} />
        <Kpi T={T} k={k} icon={ShieldCheck} label="Changes approved by people" value={94.1} fmt={pct} delta={1.3} color="#22C55E" spark={gen(10, 17, 93, 2, 0.1)} />
      </div>
      <div className="grid grid-cols-[1.9fr_1fr] gap-3">
        <Card T={T} title="Latency" sub="Seconds · SLO 2.5 s at p95" action={<Menu T={T} items={menu(toast, "Latency")} />}>
          <LineChart {...lineColors(T)} kind="spline" height={210} labels={labels} min={0} max={4} yFmt={(v) => `${v.toFixed(1)}s`} thresholds={[{ value: 2.5, label: "SLO", color: "#F43F5E" }]}
            series={[{ name: "p50", data: p50, color: T.pal[1] }, { name: "p95", data: p95, color: T.pal[0], fill: true }]} />
        </Card>
        <Card T={T} title="Monthly AI budget" sub="Hard cap with kill switch at 100%"><Gauge T={T} k={k} value={range === "12m" ? 92 : 64} label="Budget used" color={range === "12m" ? "#F59E0B" : T.pal[0]} sub={range === "12m" ? "Alert sent at 90%" : "On track for the month"} /></Card>
      </div>
      <div className="grid grid-cols-[1.25fr_1fr] gap-3">
        <Card T={T} title="Spend by model" sub="USD per period" action={<Legend T={T} items={models.map((m, i) => ({ name: m, color: T.pal[i] }))} off={off} toggle={toggle} />}>
          <Bars T={T} k={k + off.size} stacked height={190} labels={labels} fmt={usd} series={models.map((m, i) => ({ name: m, color: T.pal[i], data: cost[i] })).filter((x) => !off.has(x.name))} />
        </Card>
        <Card T={T} title="Tool calls by tool" sub="Read tools dominate; writes need approval">
          <Treemap T={T} k={k} height={190} items={[
            { name: "tasks.search", value: Math.round(4200 * s), color: T.pal[0] }, { name: "meetings.read", value: Math.round(2600 * s), color: T.pal[1] },
            { name: "risks.list", value: Math.round(1500 * s), color: T.pal[2] }, { name: "schedule.read", value: Math.round(1100 * s), color: T.pal[3] },
            { name: "schedule.update", value: Math.round(380 * s), color: "#F59E0B" }, { name: "email.send", value: Math.round(140 * s), color: "#F43F5E" },
          ]} />
        </Card>
      </div>
      <Card T={T} title="Approval queue" sub="AI-proposed writes waiting for a person" pad={false}>
        <div className="pt-3">
          {queue.length ? (
            <table className="w-full text-left text-[12.5px]">
              <thead><tr style={{ background: T.soft }}>{["Proposed change", "Tenant", "Tool", "Risk", "Waiting", ""].map((h) => <th key={h} className="px-4 py-2 text-[11px] font-bold uppercase tracking-wide" style={{ color: T.muted }}>{h}</th>)}</tr></thead>
              <tbody>
                {queue.map((r) => (
                  <tr key={r.id} className="border-t" style={{ borderColor: T.line }}>
                    <td className="px-4 py-2.5 font-bold">{r.what}</td><td className="px-4" style={{ color: T.muted }}>{r.tenant}</td>
                    <td className="px-4 font-mono text-[11.5px]">{r.tool}</td><td className="px-4"><Badge color={rc(r.risk)}>{r.risk}</Badge></td><td className="px-4" style={{ color: T.muted }}>{r.age}</td>
                    <td className="px-4 text-right"><div className="inline-flex gap-1.5">
                      <button type="button" onClick={() => decide(r.id, true)} className="rounded-lg px-2.5 py-1 text-[11.5px] font-bold text-white" style={{ background: "#22C55E" }}>Approve</button>
                      <button type="button" onClick={() => decide(r.id, false)} className="rounded-lg border px-2.5 py-1 text-[11.5px] font-bold" style={{ borderColor: T.line, color: "#E11D48" }}>Reject</button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="px-4 pb-6 pt-3 text-center text-[12.5px]" style={{ color: T.muted }}>Queue is clear. New proposals appear here before anything is written.</p>}
        </div>
      </Card>
    </div>
  );
}

/* ───────────── Hospital ───────────── */

function Hospital({ T, range, k, toast }: Ctx) {
  const s = scaleOf(range);
  const labels = labelsFor(range);
  const out = useSeries(range, 61, 220, 40, 0.5);
  const inp = useSeries(range, 67, 64, 14, 0.1);
  const [off, toggle] = useOff();
  const appts: { id: string; time: string; patient: string; dept: string; doctor: string; type: string; status: string }[] = [
    { id: "p1", time: "09:00", patient: "E. Voss", dept: "Endocrinology", doctor: "Dr. A. Rahman", type: "Follow-up", status: "Checked in" },
    { id: "p2", time: "09:20", patient: "D. Okafor", dept: "Respiratory", doctor: "Dr. M. Silva", type: "Review", status: "Waiting" },
    { id: "p3", time: "09:30", patient: "M. Tanaka", dept: "Endocrinology", doctor: "Dr. A. Rahman", type: "Follow-up", status: "Booked" },
    { id: "p4", time: "10:00", patient: "R. Haddad", dept: "Cardiology", doctor: "Dr. L. Brandt", type: "New patient", status: "Booked" },
    { id: "p5", time: "10:15", patient: "S. Lindqvist", dept: "Orthopaedics", doctor: "Dr. P. Osei", type: "Post-op", status: "Waiting" },
    { id: "p6", time: "10:40", patient: "J. Moreau", dept: "Cardiology", doctor: "Dr. L. Brandt", type: "Review", status: "Cancelled" },
    { id: "p7", time: "11:00", patient: "A. Novak", dept: "Respiratory", doctor: "Dr. M. Silva", type: "New patient", status: "Booked" },
  ];
  const sc = (v: string) => (v === "Checked in" ? "#22C55E" : v === "Waiting" ? "#F59E0B" : v === "Cancelled" ? "#F43F5E" : T.pal[0]);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-3">
        <Kpi T={T} k={k} icon={Users} label="Outpatient visits" value={1548 * s} fmt={k1} delta={5.1} color={T.pal[0]} spark={out.slice(-10)} />
        <Kpi T={T} k={k} icon={Bed} label="Admissions" value={448 * s} fmt={k1} delta={-2.3} color={T.pal[1]} spark={inp.slice(-10)} />
        <Kpi T={T} k={k} icon={Activity} label="Bed occupancy" value={82.4} fmt={pct} delta={1.8} color="#F59E0B" spark={gen(10, 71, 80, 4, 0.2)} />
        <Kpi T={T} k={k} icon={Clock} label="Median ED wait" value={24} fmt={(v) => `${Math.round(v)} min`} delta={-12.6} color="#22C55E" spark={gen(10, 73, 30, 5, -0.6)} />
      </div>
      <div className="grid grid-cols-[1.9fr_1fr] gap-3">
        <Card T={T} title="Outpatients vs inpatients" sub="Visits per period" action={<div className="flex items-center gap-2"><Legend T={T} items={[{ name: "Outpatients", color: T.pal[0] }, { name: "Inpatients", color: T.pal[1] }]} off={off} toggle={toggle} /><Menu T={T} items={menu(toast, "Patient trend")} /></div>}>
          <Bars T={T} k={k + off.size} height={215} labels={labels} series={[{ name: "Outpatients", color: T.pal[0], data: out }, { name: "Inpatients", color: T.pal[1], data: inp }].filter((x) => !off.has(x.name))} />
        </Card>
        <Card T={T} title="Patient satisfaction" sub="Post-visit survey"><Donut T={T} k={k} size={128} center="4.5 / 5" parts={[{ name: "Very satisfied", value: Math.round(612 * s), color: "#22C55E" }, { name: "Satisfied", value: Math.round(284 * s), color: T.pal[0] }, { name: "Neutral", value: Math.round(71 * s), color: "#F59E0B" }, { name: "Unsatisfied", value: Math.round(33 * s), color: "#F43F5E" }]} /></Card>
      </div>
      <div className="grid grid-cols-[1fr_1.35fr] gap-3">
        <Card T={T} title="Ward occupancy" sub="Beds in use"><HBars T={T} k={k} fmt={(v) => `${v}%`} max={100} rows={[
          { label: "Cardiology", value: 91, color: "#F43F5E", note: "41/45" }, { label: "General medicine", value: 86, color: "#F59E0B", note: "52/60" },
          { label: "Orthopaedics", value: 78, color: T.pal[0], note: "28/36" }, { label: "Respiratory", value: 74, color: T.pal[0], note: "20/27" }, { label: "Maternity", value: 62, color: "#22C55E", note: "18/29" },
        ]} /></Card>
        <Card T={T} title="Emergency arrivals" sub="By hour of day · typical week"><Heatmap T={T} rows={DAYS} cols={HOURS} colEvery={4} color="#F43F5E" fmt={(v) => `${Math.round(v)} arrivals`} data={DAYS.map((_, d) => HOURS.map((_, h) => 3 + Math.max(0, Math.sin(((h - 7) / 16) * Math.PI)) * (10 + (d >= 5 ? 5 : 0)) + ((d * 3 + h) % 4)))} /></Card>
      </div>
      <Card T={T} title="Today’s clinic list" sub="Fictional patients · initials only on dashboards" pad={false} action={<Menu T={T} items={menu(toast, "Clinic list")} />}>
        <div className="pt-3"><DataTable T={T} idKey="id" rows={appts} pageSize={5} search={["patient", "doctor", "dept"]} filter={{ key: "status", options: ["Booked", "Waiting", "Checked in"] }} cols={[
          { key: "time", label: "Time" }, { key: "patient", label: "Patient", render: (r) => <span className="font-bold">{r.patient}</span> },
          { key: "dept", label: "Department" }, { key: "doctor", label: "Clinician", render: (r) => <span style={{ color: T.muted }}>{r.doctor}</span> },
          { key: "type", label: "Visit" }, { key: "status", label: "Status", render: (r) => <Badge color={sc(r.status)}>{r.status}</Badge> },
        ] as Col<(typeof appts)[number]>[]} /></div>
      </Card>
    </div>
  );
}

/* ───────────── Chart gallery ───────────── */

function Gallery({ T, k }: Ctx) {
  const L = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const a = gen(12, 3, 60, 18, 2), b = gen(12, 9, 45, 12, 1.4);
  const [kind, setKind] = useState<"spline" | "line" | "area" | "column">("area");
  return (
    <div className="grid grid-cols-3 gap-3">
      <Card T={T} className="col-span-2" title="Line · area · column" sub="Same data, four renderings" action={
        <div className="flex rounded-lg p-0.5" style={{ background: T.soft }}>{(["spline", "line", "area", "column"] as const).map((x) => <button key={x} type="button" onClick={() => setKind(x)} className="rounded-md px-2 py-0.5 text-[11px] font-bold capitalize" style={{ background: kind === x ? T.panel : "transparent", color: kind === x ? T.accent : T.muted }}>{x}</button>)}</div>}>
        <LineChart {...lineColors(T)} kind={kind} height={200} labels={L} min={0} series={[{ name: "Revenue", data: a, color: T.pal[0] }, { name: "Costs", data: b, color: T.pal[1] }]} />
      </Card>
      <Card T={T} title="Gauge" sub="Single value against a target"><Gauge T={T} k={k} value={72} label="Quarterly target" color={T.pal[0]} /></Card>
      <Card T={T} title="Stacked bars"><Bars T={T} k={k} stacked height={170} labels={L.slice(0, 8)} series={[0, 1, 2].map((i) => ({ name: ["Web", "Mobile", "API"][i], color: T.pal[i], data: gen(8, 30 + i, 20 - i * 4, 6).map((v) => Math.max(2, v)) }))} /></Card>
      <Card T={T} title="Grouped bars"><Bars T={T} k={k} height={170} labels={["Q1", "Q2", "Q3", "Q4"]} series={[{ name: "2025", color: T.pal[1], data: [42, 51, 48, 60] }, { name: "2026", color: T.pal[0], data: [48, 58, 61, 72] }]} /></Card>
      <Card T={T} title="Donut"><Donut T={T} k={k} size={118} parts={[{ name: "Direct", value: 420, color: T.pal[0] }, { name: "Referral", value: 260, color: T.pal[1] }, { name: "Social", value: 140, color: T.pal[2] }, { name: "Email", value: 90, color: T.pal[3] }]} /></Card>
      <Card T={T} title="Treemap"><Treemap T={T} k={k} height={170} items={[{ name: "Storage", value: 48, color: T.pal[0] }, { name: "Compute", value: 31, color: T.pal[1] }, { name: "Network", value: 12, color: T.pal[2] }, { name: "AI", value: 18, color: T.pal[3] }, { name: "Other", value: 6, color: "#94A3B8" }]} /></Card>
      <Card T={T} title="Funnel"><Funnel T={T} k={k} color={T.pal[0]} steps={[{ label: "Visitors", value: 12400 }, { label: "Sign-ups", value: 3100 }, { label: "Activated", value: 1800 }, { label: "Paid", value: 640 }]} /></Card>
      <Card T={T} title="Progress bars"><HBars T={T} k={k} fmt={(v) => `${v}%`} max={100} rows={[{ label: "Design", value: 92, color: T.pal[0] }, { label: "Build", value: 68, color: T.pal[1] }, { label: "QA", value: 41, color: T.pal[2] }, { label: "Launch", value: 12, color: T.pal[3] }]} /></Card>
      <Card T={T} className="col-span-2" title="Heatmap" sub="Activity by weekday and hour"><Heatmap T={T} rows={DAYS} cols={HOURS} colEvery={3} color={T.pal[0]} data={DAYS.map((_, d) => HOURS.map((_, h) => Math.max(0, Math.sin(((h - 7) / 14) * Math.PI)) * (40 + ((d * 11 + h * 5) % 25)) * (d > 4 ? 0.4 : 1)))} /></Card>
      <Card T={T} title="KPI with sparkline"><Kpi T={T} k={k} icon={DollarSign} label="Monthly revenue" value={84210} fmt={usd} delta={12.4} color={T.pal[0]} spark={a} /></Card>
    </div>
  );
}

/* ───────────── Tables ───────────── */

function Tables({ T, toast }: Ctx) {
  const roles = ["Admin", "Editor", "Viewer"];
  const first = ["Amara", "Ben", "Chen", "Dalia", "Emil", "Farah", "Gus", "Hana", "Ivan", "Jade", "Kofi", "Lena", "Marco", "Nia", "Omar", "Priya", "Quinn", "Rosa"];
  const users = first.map((n, i) => ({
    id: `u${i}`, name: `${n} ${["Ellis", "Park", "Wong", "Haddad", "Sørensen", "Ali", "Moreau", "Ito", "Petrov", "Lee", "Mensah", "Ortiz", "Silva", "Brooks", "Nasser", "Nair", "Doyle", "Vega"][i]}`,
    email: `${n.toLowerCase()}@acme.example`, role: roles[i % 3], team: ["Product", "Engineering", "Sales", "Support"][i % 4], seen: (i * 7) % 30 + 1, status: i % 7 === 3 ? "Suspended" : i % 5 === 2 ? "Invited" : "Active",
  }));
  const sc = (v: string) => (v === "Active" ? "#22C55E" : v === "Invited" ? "#F59E0B" : "#F43F5E");
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-3">
        {[["Members", users.length, T.pal[0]], ["Active", users.filter((u) => u.status === "Active").length, "#22C55E"], ["Pending invites", users.filter((u) => u.status === "Invited").length, "#F59E0B"]].map(([l, v, c]) => (
          <div key={l as string} className="flex items-center gap-3 rounded-2xl border p-3.5" style={{ background: T.panel, borderColor: T.line }}>
            <span className="grid h-10 w-10 place-items-center rounded-xl" style={{ background: tint(c as string, 0.14), color: c as string }}><Users className="h-5 w-5" /></span>
            <div><p className="text-[11.5px]" style={{ color: T.muted }}>{l as string}</p><p className="text-[20px] font-extrabold">{v as number}</p></div>
          </div>
        ))}
      </div>
      <Card T={T} title="Workspace members" sub="Search, filter by role, sort any column, select rows for bulk export" pad={false} action={<button type="button" onClick={() => toast("Invite sent (sample)")} className="rounded-xl px-3 py-1.5 text-[11.5px] font-bold text-white" style={{ background: T.accent }}>+ Invite</button>}>
        <div className="pt-3"><DataTable T={T} idKey="id" rows={users} pageSize={7} selectable onBulk={(n) => toast(`${n} members exported (sample)`)} search={["name", "email", "team"]} filter={{ key: "role", options: roles }} cols={[
          { key: "name", label: "Name", render: (r) => <span className="flex items-center gap-2"><span className="grid h-7 w-7 place-items-center rounded-full text-[10.5px] font-bold text-white" style={{ background: T.pal[Number(r.id.slice(1)) % T.pal.length] }}>{r.name.split(" ").map((x) => x[0]).join("")}</span><span><b>{r.name}</b><span className="block text-[11px]" style={{ color: T.dim }}>{r.email}</span></span></span> },
          { key: "role", label: "Role" }, { key: "team", label: "Team" },
          { key: "seen", label: "Last seen", align: "right", render: (r) => `${r.seen} d ago` },
          { key: "status", label: "Status", render: (r) => <Badge color={sc(r.status)}>{r.status}</Badge> },
        ] as Col<(typeof users)[number]>[]} /></div>
      </Card>
      <p className="flex items-center gap-1.5 text-[11px]" style={{ color: T.dim }}><LayoutGrid className="h-3.5 w-3.5" /> The same table component powers the sites, meetings and clinic lists on the dashboards.</p>
    </div>
  );
}
