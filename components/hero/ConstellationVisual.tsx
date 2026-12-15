"use client";

import { ArrowUpRight, Hand, MousePointer2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@/components/Providers";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * Hero visual: "Stack in 3D". The technologies from my case studies on three tilted orbits
 * (product, cloud & data, AI). Drag to spin, click a technology to see which projects use it, or
 * pick a project lens to light up its stack. Keep SKILLS in step with each project's `stack`.
 */

const PROJECTS = [
  { slug: "solar-iot-platform", short: "Solar IoT", proof: { v: "30,000+", k: "devices" } },
  { slug: "ai-meeting-intelligence", short: "Meeting AI · RAG", proof: { v: "50–100", k: "meetings / week" } },
  { slug: "ai-platform", short: "AI Platform", proof: { v: "3 layers", k: "tenant isolation" } },
  { slug: "healthcare-platform", short: "Healthcare", proof: { v: "98%", k: "faster APIs" } },
];

type Ring = "product" | "cloud" | "ai";
const SKILLS: { name: string; ring: Ring; projects: string[] }[] = [
  { name: "Node.js", ring: "product", projects: ["healthcare-platform"] },
  { name: "NestJS", ring: "product", projects: ["ai-meeting-intelligence", "healthcare-platform"] },
  { name: "Next.js", ring: "product", projects: ["healthcare-platform"] },
  { name: "Express", ring: "product", projects: ["healthcare-platform"] },
  { name: "Stripe", ring: "product", projects: ["healthcare-platform"] },
  { name: "AWS IoT Core", ring: "cloud", projects: ["solar-iot-platform"] },
  { name: "MQTT", ring: "cloud", projects: ["solar-iot-platform"] },
  { name: "Lambda", ring: "cloud", projects: ["solar-iot-platform", "ai-meeting-intelligence"] },
  { name: "SQS", ring: "cloud", projects: ["solar-iot-platform"] },
  { name: "Redis", ring: "cloud", projects: ["solar-iot-platform", "healthcare-platform"] },
  { name: "PostgreSQL", ring: "cloud", projects: ["solar-iot-platform", "ai-meeting-intelligence", "healthcare-platform"] },
  { name: "CloudWatch", ring: "cloud", projects: ["solar-iot-platform"] },
  { name: "Service Bus", ring: "cloud", projects: ["ai-meeting-intelligence"] },
  { name: "Azure AI Foundry", ring: "ai", projects: ["ai-meeting-intelligence"] },
  { name: "pgvector", ring: "ai", projects: ["ai-meeting-intelligence"] },
  { name: "LLM orchestration", ring: "ai", projects: ["ai-platform"] },
  { name: "Tool calling", ring: "ai", projects: ["ai-platform"] },
  { name: "MCP", ring: "ai", projects: ["ai-platform"] },
  { name: "A2A", ring: "ai", projects: ["ai-platform"] },
  { name: "OAuth 2.0", ring: "ai", projects: ["ai-platform"] },
  { name: "RBAC", ring: "ai", projects: ["ai-platform"] },
];

/** Orbit speed while idle (1 = the original pace). Hovering a technology slows it further. */
const CRUISE = 0.5;
const HOVER_SPEED = 0.08;

const RINGS: Record<Ring, { label: string; tone: string; r: number; tilt: number; yaw: number; speed: number }> = {
  product: { label: "Product engineering", tone: "var(--accent)", r: 0.25, tilt: 1, yaw: -0.5, speed: 0.16 },
  cloud: { label: "Cloud & data", tone: "var(--accent-2)", r: 0.35, tilt: 1.05, yaw: 0.6, speed: -0.11 },
  ai: { label: "AI systems", tone: "var(--warm)", r: 0.45, tilt: 0.95, yaw: -1.3, speed: 0.08 },
};
const ORDER: Ring[] = ["product", "cloud", "ai"];
/** Shown on small screens so the orbits don't crowd. */
const CORE = new Set(["Node.js", "NestJS", "Next.js", "AWS IoT Core", "Lambda", "SQS", "Redis", "PostgreSQL", "pgvector", "LLM orchestration", "MCP", "A2A", "OAuth 2.0"]);
const LENSES = ["all", ...PROJECTS.map((p) => p.slug)];

function project(ring: (typeof RINGS)[Ring], angle: number, rotY: number, rotX: number, size: number) {
  const R = ring.r * size;
  const x0 = R * Math.cos(angle);
  const y0 = R * Math.sin(angle);
  const y1 = y0 * Math.cos(ring.tilt);
  const z1 = y0 * Math.sin(ring.tilt);
  const x2 = x0 * Math.cos(ring.yaw) - y1 * Math.sin(ring.yaw);
  const y2 = x0 * Math.sin(ring.yaw) + y1 * Math.cos(ring.yaw);
  const x3 = x2 * Math.cos(rotY) + z1 * Math.sin(rotY);
  const z3 = -x2 * Math.sin(rotY) + z1 * Math.cos(rotY);
  const y4 = y2 * Math.cos(rotX) - z3 * Math.sin(rotX);
  const z4 = y2 * Math.sin(rotX) + z3 * Math.cos(rotX);
  const cam = 2.6 * size;
  const s = Math.max(0.8, Math.min(1.18, cam / (cam - z4)));
  return { x: x3 * s, y: y4 * s, s, depth: z4 };
}

export default function ConstellationVisual() {
  const { openCase } = useApp();
  const stage = useRef<HTMLDivElement>(null);
  const chips = useRef<(HTMLButtonElement | null)[]>([]);
  const paths = useRef<(SVGPathElement | null)[]>([]);
  const lines = useRef<(SVGLineElement | null)[]>([]);
  const [lens, setLens] = useState("all");
  const [sel, setSel] = useState<number | null>(null);
  const [auto, setAuto] = useState(true);
  const [small, setSmall] = useState(false);
  const st = useRef({ t: 0, speed: CRUISE, targetSpeed: CRUISE, rotY: 0.25, rotX: -0.12, baseY: 0.25, baseX: -0.12, vY: 0, vX: 0, drag: null as null | { x: number; y: number }, press: null as null | { x: number; y: number; id: number }, dragged: false, px: 0, py: 0 });
  const lensRef = useRef("all");
  const selRef = useRef<number | null>(null);
  lensRef.current = lens;
  selRef.current = sel;

  const skills = useMemo(() => (small ? SKILLS.filter((s) => CORE.has(s.name)) : SKILLS), [small]);
  const base = useMemo(() => {
    const m = new Map<string, number>();
    ORDER.forEach((r) => {
      const list = skills.filter((s) => s.ring === r);
      list.forEach((s, i) => m.set(s.name, (i / list.length) * Math.PI * 2 + 0.7 * ORDER.indexOf(r)));
    });
    return m;
  }, [skills]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const f = () => setSmall(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  // Cycle the project lens until the visitor interacts.
  useEffect(() => {
    if (!auto || prefersReducedMotion()) return;
    const id = setInterval(() => setLens((l) => LENSES[(LENSES.indexOf(l) + 1) % LENSES.length]), 3600);
    return () => clearInterval(id);
  }, [auto]);
  const stopAuto = useCallback(() => setAuto(false), []);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const reduce = prefersReducedMotion();
    let raf = 0;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
    function frame(now: number) {
      if (!visible || !el) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = st.current;
      s.speed += (s.targetSpeed - s.speed) * Math.min(1, 4 * dt);
      if (!reduce) s.t += dt * s.speed;
      if (!s.drag) {
        // Inertia after a drag, then rest where the visitor left it (plus a gentle pointer parallax).
        s.baseY += s.vY * dt;
        s.baseX = Math.max(-0.9, Math.min(0.6, s.baseX + s.vX * dt));
        s.vY *= 0.95;
        s.vX *= 0.92;
        s.rotY += (s.baseY + 0.35 * s.px - s.rotY) * Math.min(1, dt * 6);
        s.rotX += (s.baseX + 0.18 * s.py - s.rotX) * Math.min(1, dt * 6);
      }
      const w = el.clientWidth, h = el.clientHeight;
      const size = 0.98 * Math.min(w, h);
      const cx = w / 2, cy = h / 2;
      const ln = lensRef.current, sl = selRef.current;
      ORDER.forEach((r, k) => {
        const ring = RINGS[r];
        let back = "", front = "", prevBack: boolean | null = null;
        for (let i = 0; i <= 96; i++) {
          const p = project(ring, (i / 96) * Math.PI * 2, s.rotY, s.rotX, size);
          const isBack = p.depth < 0;
          const pt = `${(cx + p.x).toFixed(1)} ${(cy + p.y).toFixed(1)} `;
          const cmd = prevBack === isBack ? "L" : "M";
          if (isBack) back += cmd + pt; else front += cmd + pt;
          prevBack = isBack;
        }
        paths.current[2 * k]?.setAttribute("d", back);
        paths.current[2 * k + 1]?.setAttribute("d", front);
      });
      skills.forEach((sk, i) => {
        const chip = chips.current[i];
        if (!chip) return;
        const ring = RINGS[sk.ring];
        const a = base.get(sk.name)! + s.t * ring.speed * Math.PI * 2 * 0.18;
        const p = project(ring, a, s.rotY, s.rotX, size);
        const inLens = ln === "all" || sk.projects.includes(ln);
        const isSel = sl === i;
        const d = Math.max(-1, Math.min(1, p.depth / (ring.r * size)));
        const op = isSel ? 1 : ln === "all" ? 0.55 + ((d + 1) / 2) * 0.45 : inLens ? 1 : 0.12;
        const sc = p.s * (inLens && ln !== "all" ? 1.06 : 1) * (isSel ? 1.12 : 1);
        chip.style.transform = `translate(-50%, -50%) translate(${(cx + p.x).toFixed(1)}px, ${(cy + p.y).toFixed(1)}px) scale(${sc.toFixed(3)})`;
        chip.style.opacity = op.toFixed(2);
        chip.style.zIndex = String(Math.round(50 + 40 * d));
        chip.style.filter = d < -0.35 && !inLens ? `blur(${(-(1.2 * d)).toFixed(1)}px)` : "none";
        const line = lines.current[i];
        if (line) {
          line.setAttribute("x1", String(cx));
          line.setAttribute("y1", String(cy));
          line.setAttribute("x2", (cx + p.x).toFixed(1));
          line.setAttribute("y2", (cy + p.y).toFixed(1));
          line.style.opacity = ln !== "all" && inLens ? "0.55" : isSel ? "0.7" : "0";
        }
      });
      raf = requestAnimationFrame(frame);
    }
    io.observe(el);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [skills, base]);

  const endDrag = () => {
    const s = st.current;
    s.drag = null;
    s.press = null;
    // Let the click that ends a drag through the event loop before re-enabling chip clicks.
    if (s.dragged) window.setTimeout(() => { s.dragged = false; }, 0);
  };
  const picked = sel !== null ? skills[sel] : null;
  const proj = lens !== "all" ? PROJECTS.find((p) => p.slug === lens) : null;
  const count = lens !== "all" ? SKILLS.filter((s) => s.projects.includes(lens)).length : SKILLS.length;
  const core = picked
    ? { v: `${picked.projects.length}×`, k: picked.projects.length === 1 ? "project uses it" : "projects use it" }
    : proj ? proj.proof : { v: "7+ yrs", k: "in production" };

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        ref={stage}
        className="absolute inset-x-0 bottom-[100px] top-14 cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={(e) => {
          // Press anywhere, chips included: it becomes a drag once the pointer moves a few pixels.
          st.current.press = { x: e.clientX, y: e.clientY, id: e.pointerId };
          st.current.dragged = false;
        }}
        onPointerMove={(e) => {
          const s = st.current;
          const el = stage.current;
          if (!el) return;
          const r = el.getBoundingClientRect();
          s.px = (e.clientX - r.left) / r.width - 0.5;
          s.py = (e.clientY - r.top) / r.height - 0.5;
          if (s.press && !s.drag && Math.hypot(e.clientX - s.press.x, e.clientY - s.press.y) > 5) {
            stopAuto();
            s.drag = { x: s.press.x, y: s.press.y };
            s.dragged = true;
            try { el.setPointerCapture(s.press.id); } catch { /* pointer already released */ }
          }
          if (s.drag) {
            const dx = e.clientX - s.drag.x, dy = e.clientY - s.drag.y;
            s.baseY += 0.009 * dx;
            s.baseX = Math.max(-0.9, Math.min(0.6, s.baseX + 0.006 * dy));
            s.rotY = s.baseY + 0.35 * s.px;
            s.rotX = s.baseX + 0.18 * s.py;
            s.vY = 0.55 * dx;
            s.vX = 0.3 * dy;
            s.drag = { x: e.clientX, y: e.clientY };
          }
        }}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerLeave={() => { st.current.px = 0; st.current.py = 0; }}
      >
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {ORDER.map((r, k) => (
            <g key={r}>
              <path ref={(el) => { paths.current[2 * k] = el; }} fill="none" strokeWidth="1" strokeDasharray="2 5" style={{ stroke: RINGS[r].tone, opacity: 0.25 }} />
              <path ref={(el) => { paths.current[2 * k + 1] = el; }} fill="none" strokeWidth="1.2" style={{ stroke: RINGS[r].tone, opacity: 0.55 }} />
            </g>
          ))}
          {skills.map((sk, i) => (
            <line key={sk.name} ref={(el) => { lines.current[i] = el; }} strokeWidth="1.2" strokeDasharray="3 4" className="cn-line" style={{ stroke: RINGS[sk.ring].tone, opacity: 0, transition: "opacity .5s" }} />
          ))}
        </svg>

        <div className="pointer-events-none absolute left-1/2 top-1/2 z-50 grid h-[88px] w-[88px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-accent/50 bg-panel shadow-[0_0_80px_rgb(var(--glow)/0.35)] sm:h-[104px] sm:w-[104px]">
          <span className="absolute inset-[-10px] rounded-full border border-accent/20" />
          <span className="absolute inset-0 animate-ping rounded-full border border-accent/25 [animation-duration:3.2s]" />
          <div key={core.v + core.k} className="hv-in px-2 text-center">
            <p className="whitespace-nowrap text-[17px] font-semibold leading-none tracking-[-0.04em] sm:text-[21px]">{core.v}</p>
            <p className="mt-1 font-mono text-[8.5px] leading-tight text-dim sm:text-[9px]">{core.k}</p>
          </div>
        </div>

        {skills.map((sk, i) => (
          <button
            key={sk.name}
            ref={(el) => { chips.current[i] = el; }}
            type="button"
            onMouseEnter={() => { st.current.targetSpeed = HOVER_SPEED; }}
            onMouseLeave={() => { st.current.targetSpeed = CRUISE; }}
            onFocus={() => setSel(i)}
            onClick={() => { if (st.current.dragged) return; stopAuto(); setSel(sel === i ? null : i); }}
            className="absolute left-0 top-0 whitespace-nowrap rounded-full border bg-panel/90 px-2.5 py-1 text-[11px] font-medium shadow-sm backdrop-blur will-change-transform sm:px-3 sm:py-1.5 sm:text-[12.5px]"
            style={{
              borderColor: `color-mix(in srgb, ${RINGS[sk.ring].tone} ${sel === i ? 90 : 40}%, transparent)`,
              boxShadow: sel === i ? `0 0 24px color-mix(in srgb, ${RINGS[sk.ring].tone} 45%, transparent)` : undefined,
            }}
          >
            <span className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-px rounded-full" style={{ background: RINGS[sk.ring].tone }} />
            {sk.name}
          </button>
        ))}
      </div>

      <div className="pointer-events-none absolute right-5 top-4 z-[120] hidden flex-col items-end gap-1 font-mono text-[10.5px] text-dim sm:flex">
        {ORDER.map((r) => (
          <span key={r} className="flex items-center gap-1.5">{RINGS[r].label}<span className="h-1.5 w-1.5 rounded-full" style={{ background: RINGS[r].tone }} /></span>
        ))}
      </div>

      <div className="absolute left-5 top-11 z-[120] w-[230px] max-w-[60%]">
        {picked ? (
          <div key={picked.name} className="hv-in rounded-2xl border hairline bg-bg/85 p-3.5 backdrop-blur-xl">
            <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: RINGS[picked.ring].tone }}>{RINGS[picked.ring].label}</p>
            <p className="mt-1 text-[15px] font-semibold">{picked.name}</p>
            <p className="mt-2 font-mono text-[10px] text-dim">USED IN</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {picked.projects.map((slug) => (
                <button key={slug} type="button" onClick={() => openCase(slug)} className="group flex items-center gap-1 rounded-full border border-fg/10 px-2 py-0.5 text-[11px] text-ink/85 hover:border-accent hover:text-ink">
                  {PROJECTS.find((p) => p.slug === slug)?.short}
                  <ArrowUpRight className="h-3 w-3 text-accent" />
                </button>
              ))}
            </div>
          </div>
        ) : proj && small ? (
          <button key={lens} type="button" onClick={() => openCase(proj.slug)} className="hv-in flex items-center gap-1.5 rounded-full border hairline bg-bg/85 px-3 py-1.5 text-[11.5px] font-medium backdrop-blur-xl">
            {proj.short} · {count} tech <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
          </button>
        ) : proj ? (
          <button key={lens} type="button" onClick={() => openCase(proj.slug)} className="hv-in group block w-full rounded-2xl border hairline bg-bg/85 p-3.5 text-left backdrop-blur-xl hover:border-accent/50">
            <p className="font-mono text-[10px] uppercase tracking-wider text-accent">Project lens</p>
            <p className="mt-1 text-[15px] font-semibold">{proj.short}</p>
            <p className="mt-1 text-[11.5px] text-muted">{count} technologies, wired to the core</p>
            <p className="mt-2 flex items-center gap-1 text-[11.5px] font-medium text-accent">Open case study <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></p>
          </button>
        ) : (
          <p key="hint" className="hv-in flex items-center gap-2 font-mono text-[10.5px] text-dim">
            <Hand className="h-3.5 w-3.5" /> drag to spin · <MousePointer2 className="h-3.5 w-3.5" /> click a tech
          </p>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-[60px] z-[120] flex justify-center px-4">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-full border hairline bg-bg/70 p-1 backdrop-blur-xl" role="group" aria-label="Show the stack for a project">
          {LENSES.map((l) => {
            const on = l === lens;
            const label = l === "all" ? "All" : PROJECTS.find((p) => p.slug === l)!.short;
            return (
              <button key={l} type="button" onClick={() => { stopAuto(); setLens(l); setSel(null); }} aria-pressed={on}
                className={`relative shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors duration-300 ${on ? "bg-fg/[0.08] text-ink" : "text-muted hover:text-ink"}`}>
                {label}
                {on && auto ? <span className="absolute inset-x-3 bottom-0.5 h-px origin-left animate-[lensbar_3.6s_linear] bg-accent" /> : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
