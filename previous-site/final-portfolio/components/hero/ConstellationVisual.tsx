"use client";

import { ArrowUpRight, Hand, MousePointer2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "@final/components/Providers";
import { prefersReducedMotion } from "@final/lib/gsap";

/**
 * Hero visual: "Stack in 3D".
 * Three tilted orbits (like an atom) carry every technology from my case-study stacks. Items move
 * in real 3D — they pass behind the core, shrink and fade with depth. Drag to spin it.
 * Project lenses light up the exact stack each project used and draw it back to the core; idle,
 * the lenses cycle on their own so the story tells itself. Click a technology to see where it was
 * used, and jump to that case study.
 */
type RingId = "product" | "cloud" | "ai";
type Skill = { name: string; ring: RingId; projects: string[] };

// `proof` is the headline result shown in the centre when the project's lens is on (all real).
const PROJECTS = [
  { slug: "solar-iot-platform", short: "Solar IoT", proof: { v: "30,000+", k: "devices" } },
  { slug: "ai-meeting-intelligence", short: "Meeting AI · RAG", proof: { v: "50–100", k: "meetings / week" } },
  { slug: "ai-platform", short: "AI Platform", proof: { v: "3 layers", k: "tenant isolation" } },
  { slug: "healthcare-platform", short: "Healthcare", proof: { v: "98%", k: "faster APIs" } },
] as const;

// Taken from each case study's stack in lib/content.ts — nothing here that isn't in a project.
const SKILLS: Skill[] = [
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

const RINGS: Record<RingId, { label: string; tone: string; r: number; tilt: number; yaw: number; speed: number }> = {
  product: { label: "Product engineering", tone: "var(--accent)", r: 0.25, tilt: 1.0, yaw: -0.5, speed: 0.16 },
  cloud: { label: "Cloud & data", tone: "var(--accent-2)", r: 0.35, tilt: 1.05, yaw: 0.6, speed: -0.11 },
  ai: { label: "AI systems", tone: "var(--warm)", r: 0.45, tilt: 0.95, yaw: -1.3, speed: 0.08 },
};
const RING_IDS: RingId[] = ["product", "cloud", "ai"];
const SMALL = new Set(["Node.js", "NestJS", "Next.js", "AWS IoT Core", "Lambda", "SQS", "Redis", "PostgreSQL", "pgvector", "LLM orchestration", "MCP", "A2A", "OAuth 2.0"]);
const LENSES = ["all", ...PROJECTS.map((p) => p.slug)] as const;
type Lens = (typeof LENSES)[number];

function project(r: { r: number; tilt: number; yaw: number }, theta: number, rotY: number, rotX: number, size: number) {
  const R = r.r * size;
  const x0 = R * Math.cos(theta), y0 = R * Math.sin(theta);
  // ring tilt (about X), then ring yaw (in the screen plane)
  const y1 = y0 * Math.cos(r.tilt), z1 = y0 * Math.sin(r.tilt);
  const x2 = x0 * Math.cos(r.yaw) - y1 * Math.sin(r.yaw);
  const y2 = x0 * Math.sin(r.yaw) + y1 * Math.cos(r.yaw);
  // global spin from drag / pointer (about Y, then X)
  const x3 = x2 * Math.cos(rotY) + z1 * Math.sin(rotY);
  const z3 = -x2 * Math.sin(rotY) + z1 * Math.cos(rotY);
  const y4 = y2 * Math.cos(rotX) - z3 * Math.sin(rotX);
  const z4 = y2 * Math.sin(rotX) + z3 * Math.cos(rotX);
  const f = size * 2.6;
  const s = Math.max(0.8, Math.min(1.18, f / (f - z4)));
  return { x: x3 * s, y: y4 * s, s, depth: z4 };
}

export default function ConstellationVisual() {
  const { openCase } = useApp();
  const box = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const ringPaths = useRef<(SVGPathElement | null)[]>([]);
  const lines = useRef<(SVGLineElement | null)[]>([]);
  const [lens, setLens] = useState<Lens>("all");
  const [focus, setFocus] = useState<number | null>(null);
  const [auto, setAuto] = useState(true);
  const [small, setSmall] = useState(false);

  // mutable animation state
  const st = useRef({ t: 0, speed: 1, targetSpeed: 1, rotY: 0.25, rotX: -0.12, vY: 0, vX: 0, drag: null as null | { x: number; y: number }, px: 0, py: 0 });
  const lensRef = useRef<Lens>("all");
  const focusRef = useRef<number | null>(null);
  lensRef.current = lens;
  focusRef.current = focus;

  const visible = useMemo(() => (small ? SKILLS.filter((x) => SMALL.has(x.name)) : SKILLS), [small]);
  const offsets = useMemo(() => {
    const m = new Map<string, number>();
    RING_IDS.forEach((rid) => {
      const list = visible.filter((s) => s.ring === rid);
      list.forEach((s, k) => m.set(s.name, (k / list.length) * Math.PI * 2 + RING_IDS.indexOf(rid) * 0.7));
    });
    return m;
  }, [visible]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const on = () => setSmall(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  // Idle story: cycle through the project lenses until the visitor takes over.
  useEffect(() => {
    if (!auto || prefersReducedMotion()) return;
    const id = setInterval(() => setLens((l) => LENSES[(LENSES.indexOf(l) + 1) % LENSES.length]), 3600);
    return () => clearInterval(id);
  }, [auto]);

  const takeOver = useCallback(() => setAuto(false), []);

  // Render loop: positions, depth, rings and lens lines.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const reduced = prefersReducedMotion();
    let raf = 0, last = performance.now(), running = true;

    const io = new IntersectionObserver(([e]) => {
      running = e.isIntersecting;
      if (running) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
    io.observe(el);

    function frame(now: number) {
      if (!running || !el) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const S = st.current;
      S.speed += (S.targetSpeed - S.speed) * Math.min(1, dt * 4);
      if (!reduced) S.t += dt * S.speed;
      if (!S.drag) {
        // inertia after a drag, plus a gentle pull toward the pointer
        S.rotY += S.vY * dt; S.rotX += S.vX * dt;
        S.vY *= 0.94; S.vX *= 0.94;
        S.rotX += ((-0.12 + S.py * 0.18) - S.rotX) * dt * 1.5;
        if (Math.abs(S.vY) < 0.01) S.rotY += ((0.25 + S.px * 0.35) - S.rotY) * dt * 0.6;
      }
      const w = el.clientWidth, h = el.clientHeight;
      const size = Math.min(w, h) * 0.98;
      const cx = w / 2, cy = h / 2;
      const L = lensRef.current, F = focusRef.current;

      // rings: front and back halves as one path each
      RING_IDS.forEach((rid, ri) => {
        const r = RINGS[rid];
        // Split the ellipse into the half behind the core (dashed) and the half in front.
        let back = "", front = "", prev: boolean | null = null;
        for (let k = 0; k <= 96; k++) {
          const p = project(r, (k / 96) * Math.PI * 2, S.rotY, S.rotX, size);
          const behind = p.depth < 0;
          const pt = `${(cx + p.x).toFixed(1)} ${(cy + p.y).toFixed(1)} `;
          const cmd = prev === behind ? "L" : "M";
          if (behind) back += cmd + pt; else front += cmd + pt;
          prev = behind;
        }
        ringPaths.current[ri * 2]?.setAttribute("d", back);
        ringPaths.current[ri * 2 + 1]?.setAttribute("d", front);
      });

      visible.forEach((sk, i) => {
        const node = items.current[i];
        if (!node) return;
        const r = RINGS[sk.ring];
        const theta = offsets.get(sk.name)! + S.t * r.speed * (Math.PI * 2) * 0.18;
        const p = project(r, theta, S.rotY, S.rotX, size);
        const lit = L === "all" ? true : sk.projects.includes(L);
        const isFocus = F === i;
        const depthN = Math.max(-1, Math.min(1, p.depth / (r.r * size)));
        const base = 0.55 + 0.45 * ((depthN + 1) / 2);
        const op = isFocus ? 1 : L === "all" ? base : lit ? 1 : 0.12;
        const sc = p.s * (lit && L !== "all" ? 1.06 : 1) * (isFocus ? 1.12 : 1);
        node.style.transform = `translate(-50%, -50%) translate(${(cx + p.x).toFixed(1)}px, ${(cy + p.y).toFixed(1)}px) scale(${sc.toFixed(3)})`;
        node.style.opacity = op.toFixed(2);
        node.style.zIndex = String(Math.round(50 + depthN * 40));
        node.style.filter = depthN < -0.35 && !lit ? `blur(${(-depthN * 1.2).toFixed(1)}px)` : "none";
        const line = lines.current[i];
        if (line) {
          line.setAttribute("x1", String(cx)); line.setAttribute("y1", String(cy));
          line.setAttribute("x2", (cx + p.x).toFixed(1)); line.setAttribute("y2", (cy + p.y).toFixed(1));
          line.style.opacity = L !== "all" && lit ? "0.55" : isFocus ? "0.7" : "0";
        }
      });
      raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [visible, offsets]);

  // pointer: drag to spin, gentle parallax otherwise
  const onDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    takeOver();
    st.current.drag = { x: e.clientX, y: e.clientY };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const S = st.current, el = box.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    S.px = (e.clientX - b.left) / b.width - 0.5;
    S.py = (e.clientY - b.top) / b.height - 0.5;
    if (S.drag) {
      const dx = e.clientX - S.drag.x, dy = e.clientY - S.drag.y;
      S.rotY += dx * 0.008; S.rotX = Math.max(-0.9, Math.min(0.6, S.rotX + dy * 0.006));
      S.vY = dx * 0.5; S.vX = dy * 0.3;
      S.drag = { x: e.clientX, y: e.clientY };
    }
  };
  const onUp = () => { st.current.drag = null; };

  const pickLens = (l: Lens) => { takeOver(); setLens(l); setFocus(null); };
  const sel = focus !== null ? visible[focus] : null;
  const lensProject = lens !== "all" ? PROJECTS.find((p) => p.slug === lens)! : null;
  const lensCount = lens !== "all" ? SKILLS.filter((s) => s.projects.includes(lens)).length : SKILLS.length;
  const centre = sel
    ? { v: `${sel.projects.length}×`, k: sel.projects.length === 1 ? "project uses it" : "projects use it" }
    : lensProject
      ? lensProject.proof
      : { v: "7+ yrs", k: "in production" };

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div
        ref={box}
        className="absolute inset-x-0 bottom-[100px] top-14 cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onPointerLeave={() => { st.current.px = 0; st.current.py = 0; }}
      >
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {RING_IDS.map((rid, ri) => (
            <g key={rid}>
              <path ref={(n) => { ringPaths.current[ri * 2] = n; }} fill="none" strokeWidth="1" strokeDasharray="2 5" style={{ stroke: RINGS[rid].tone, opacity: 0.25 }} />
              <path ref={(n) => { ringPaths.current[ri * 2 + 1] = n; }} fill="none" strokeWidth="1.2" style={{ stroke: RINGS[rid].tone, opacity: 0.55 }} />
            </g>
          ))}
          {visible.map((s, i) => (
            <line key={s.name} ref={(n) => { lines.current[i] = n; }} strokeWidth="1.2" strokeDasharray="3 4" className="cn-line" style={{ stroke: RINGS[s.ring].tone, opacity: 0, transition: "opacity .5s" }} />
          ))}
        </svg>

        {/* core */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 z-50 grid h-[88px] w-[88px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-accent/50 bg-panel shadow-[0_0_80px_rgb(var(--glow)/0.35)] sm:h-[104px] sm:w-[104px]">
          <span className="absolute inset-[-10px] rounded-full border border-accent/20" />
          <span className="absolute inset-0 animate-ping rounded-full border border-accent/25 [animation-duration:3.2s]" />
          {/* The centre shows the proof behind whatever is lit up around it. */}
          <div key={centre.v + centre.k} className="hv-in px-2 text-center">
            <p className="whitespace-nowrap text-[17px] font-semibold leading-none tracking-[-0.04em] sm:text-[21px]">{centre.v}</p>
            <p className="mt-1 font-mono text-[8.5px] leading-tight text-dim sm:text-[9px]">{centre.k}</p>
          </div>
        </div>

        {visible.map((s, i) => (
          <button
            key={s.name}
            ref={(n) => { items.current[i] = n; }}
            type="button"
            onMouseEnter={() => { st.current.targetSpeed = 0.15; }}
            onMouseLeave={() => { st.current.targetSpeed = 1; }}
            onFocus={() => setFocus(i)}
            onClick={() => { takeOver(); setFocus(focus === i ? null : i); }}
            className="absolute left-0 top-0 whitespace-nowrap rounded-full border bg-panel/90 px-2.5 py-1 text-[11px] font-medium shadow-sm backdrop-blur will-change-transform sm:px-3 sm:py-1.5 sm:text-[12.5px]"
            style={{ borderColor: `color-mix(in srgb, ${RINGS[s.ring].tone} ${focus === i ? 90 : 40}%, transparent)`, boxShadow: focus === i ? `0 0 24px color-mix(in srgb, ${RINGS[s.ring].tone} 45%, transparent)` : undefined }}
          >
            <span className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-px rounded-full" style={{ background: RINGS[s.ring].tone }} />
            {s.name}
          </button>
        ))}
      </div>

      {/* legend */}
      <div className="pointer-events-none absolute right-5 top-4 z-[120] hidden flex-col items-end gap-1 font-mono text-[10.5px] text-dim sm:flex">
        {RING_IDS.map((rid) => (
          <span key={rid} className="flex items-center gap-1.5">{RINGS[rid].label}<span className="h-1.5 w-1.5 rounded-full" style={{ background: RINGS[rid].tone }} /></span>
        ))}
      </div>

      {/* info card */}
      <div className="absolute left-5 top-11 z-[120] w-[230px] max-w-[60%]">
        {sel ? (
          <div key={sel.name} className="hv-in rounded-2xl border hairline bg-bg/85 p-3.5 backdrop-blur-xl">
            <p className="font-mono text-[10px] uppercase tracking-wider" style={{ color: RINGS[sel.ring].tone }}>{RINGS[sel.ring].label}</p>
            <p className="mt-1 text-[15px] font-semibold">{sel.name}</p>
            <p className="mt-2 font-mono text-[10px] text-dim">USED IN</p>
            <div className="mt-1 flex flex-wrap gap-1">
              {sel.projects.map((slug) => (
                <button key={slug} type="button" onClick={() => openCase(slug)} className="group flex items-center gap-1 rounded-full border border-fg/10 px-2 py-0.5 text-[11px] text-ink/85 hover:border-accent hover:text-ink">
                  {PROJECTS.find((p) => p.slug === slug)?.short}<ArrowUpRight className="h-3 w-3 text-accent" />
                </button>
              ))}
            </div>
          </div>
        ) : lensProject && small ? (
          <button key={lens} type="button" onClick={() => openCase(lensProject.slug)} className="hv-in flex items-center gap-1.5 rounded-full border hairline bg-bg/85 px-3 py-1.5 text-[11.5px] font-medium backdrop-blur-xl">
            {lensProject.short} · {lensCount} tech <ArrowUpRight className="h-3.5 w-3.5 text-accent" />
          </button>
        ) : lensProject ? (
          <button key={lens} type="button" onClick={() => openCase(lensProject.slug)} className="hv-in group block w-full rounded-2xl border hairline bg-bg/85 p-3.5 text-left backdrop-blur-xl hover:border-accent/50">
            <p className="font-mono text-[10px] uppercase tracking-wider text-accent">Project lens</p>
            <p className="mt-1 text-[15px] font-semibold">{lensProject.short}</p>
            <p className="mt-1 text-[11.5px] text-muted">{lensCount} technologies, wired to the core</p>
            <p className="mt-2 flex items-center gap-1 text-[11.5px] font-medium text-accent">Open case study <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></p>
          </button>
        ) : (
          <p key="hint" className="hv-in flex items-center gap-2 font-mono text-[10.5px] text-dim">
            <Hand className="h-3.5 w-3.5" /> drag to spin · <MousePointer2 className="h-3.5 w-3.5" /> click a tech
          </p>
        )}
      </div>

      {/* project lenses */}
      <div className="absolute inset-x-0 bottom-[60px] z-[120] flex justify-center px-4">
        <div className="flex max-w-full gap-1 overflow-x-auto rounded-full border hairline bg-bg/70 p-1 backdrop-blur-xl" role="group" aria-label="Show the stack for a project">
          {LENSES.map((l) => {
            const on = l === lens;
            const label = l === "all" ? "All" : PROJECTS.find((p) => p.slug === l)!.short;
            return (
              <button key={l} type="button" onClick={() => pickLens(l)} aria-pressed={on} className={`relative shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors duration-300 ${on ? "bg-fg/[0.08] text-ink" : "text-muted hover:text-ink"}`}>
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
