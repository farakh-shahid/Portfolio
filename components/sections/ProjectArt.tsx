import type { CSSProperties } from "react";
import type { Project } from "@/lib/content";

/**
 * Generated cover art for each project — drawn from the system itself, not stock imagery.
 * Colours are theme tokens (CSS variables), so every illustration re-skins with light/dark mode.
 */
const A = "var(--accent)", B = "var(--accent-2)", W = "var(--warm)", D = "var(--danger)";
const P = "var(--panel)", I = "var(--ink)", M = "var(--muted)", BG = "var(--bg)";
const fg = (pct: number) => `color-mix(in srgb, var(--fg) ${pct}%, transparent)`;
const f = (fill: string, extra: CSSProperties = {}): CSSProperties => ({ fill, ...extra });
const st = (stroke: string, extra: CSSProperties = {}): CSSProperties => ({ stroke, fill: "none", ...extra });
const card = (stroke: string, opacity = 1): CSSProperties => ({ fill: P, stroke, strokeOpacity: opacity });

const LABELS: Record<Project["art"], string> = {
  aiplatform: "Illustration: governed AI at the centre, connected to the meeting bot, the agent, row-level security, the audit chain, human approval and designed MCP and A2A doors",
  iot: "Illustration: a field of IoT devices streaming into a queue and four Lambda services",
  rag: "Illustration: documents split into chunks and embedded as vectors around a retrieval core",
  health: "Illustration: API response time bar shrinking from about 10 seconds to 200 milliseconds",
  frontend: "Illustration: a grid of reusable UI components assembling into a page",
};

export default function ProjectArt({ kind }: { kind: Project["art"] }) {
  const glow = kind === "health" ? B : kind === "frontend" ? W : kind === "aiplatform" ? B : A;
  return (
    <svg viewBox="0 0 600 440" className="h-full w-full" role="img" aria-label={LABELS[kind]}>
      <defs>
        <radialGradient id={`g-${kind}`} cx="50%" cy="45%" r="60%">
          <stop offset="0%" style={{ stopColor: glow, stopOpacity: 0.26 }} />
          <stop offset="100%" style={{ stopColor: BG, stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id={`l-${kind}`} x1="0" x2="1">
          <stop offset="0%" style={{ stopColor: A }} />
          <stop offset="100%" style={{ stopColor: B }} />
        </linearGradient>
      </defs>
      <rect width="600" height="440" fill={`url(#g-${kind})`} />
      {kind === "aiplatform" && <AiPlatform />}
      {kind === "iot" && <Iot />}
      {kind === "rag" && <Rag />}
      {kind === "health" && <Health />}
      {kind === "frontend" && <Frontend />}
    </svg>
  );
}

function AiPlatform() {
  const sats = [
    { x: 120, y: 90, t: "meeting bot", c: A },
    { x: 480, y: 90, t: "change sets", c: A },
    { x: 520, y: 250, t: "audit chain", c: B },
    { x: 470, y: 370, t: "MCP · A2A", c: W, dashed: true },
    { x: 130, y: 370, t: "approvals", c: B },
    { x: 80, y: 240, t: "RLS", c: A },
  ];
  return (
    <g fontFamily="monospace">
      {sats.map((s, i) => (
        <path key={i} d={`M 300 220 Q ${(300 + s.x) / 2} ${s.y > 220 ? 220 : 220} ${s.x} ${s.y}`} style={st(`url(#l-aiplatform)`, { strokeOpacity: 0.6, strokeWidth: 1.3 })} className="edge-flow" />
      ))}
      <circle cx="300" cy="220" r="118" style={st(fg(10), { strokeDasharray: "2 8" })} />
      <circle cx="300" cy="220" r="70" style={card(A, 0.8)} />
      <circle cx="300" cy="220" r="70" style={st(A, { strokeOpacity: 0.35, strokeWidth: 10 })}>
        <animate attributeName="r" values="70;84;70" dur="4s" repeatCount="indefinite" />
        <animate attributeName="stroke-opacity" values="0.35;0;0.35" dur="4s" repeatCount="indefinite" />
      </circle>
      <text x="300" y="214" textAnchor="middle" fontSize="13" style={f(I)}>governed</text>
      <text x="300" y="234" textAnchor="middle" fontSize="13" style={f(A)}>AI</text>
      {sats.map((s) => {
        const w = s.t.length * 8 + 26;
        return (
          <g key={s.t}>
            <rect x={s.x - w / 2} y={s.y - 16} width={w} height="32" rx="16" style={card(s.c, 0.75)} strokeDasharray={s.dashed ? "4 4" : undefined} />
            <text x={s.x} y={s.y + 4} textAnchor="middle" fontSize="12" style={f(I)}>{s.t}</text>
          </g>
        );
      })}
      <g transform="translate(250 40)">
        <rect width="100" height="30" rx="15" style={card(W, 0.8)} />
        <text x="50" y="19" textAnchor="middle" fontSize="11" style={f(W)}>in-app agent</text>
      </g>
      <path d="M 300 70 L 300 150" style={st(W, { strokeOpacity: 0.6 })} className="edge-flow" />
    </g>
  );
}

function Iot() {
  const dots = [];
  for (let r = 0; r < 9; r++)
    for (let c = 0; c < 12; c++) {
      const lit = (r * 7 + c * 5) % 11 === 0;
      dots.push(
        <circle key={`${r}-${c}`} cx={40 + c * 18} cy={70 + r * 34} r={lit ? 3.2 : 2} style={f(lit ? A : fg(22))}>
          {lit && <animate attributeName="opacity" values="1;0.2;1" dur={`${1.6 + ((r + c) % 4) * 0.4}s`} repeatCount="indefinite" />}
        </circle>,
      );
    }
  return (
    <g>
      {dots}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M 245 ${90 + i * 52} C 300 ${90 + i * 52}, 300 220, 340 220`} style={st("url(#l-iot)", { strokeOpacity: 0.5, strokeWidth: 1.2 })} className="edge-flow" />
      ))}
      <rect x="340" y="160" width="40" height="120" rx="10" style={card(A, 0.7)} />
      {[0, 1, 2, 3, 4].map((i) => <rect key={i} x="350" y={172 + i * 21} width="20" height="12" rx="3" style={f(A, { fillOpacity: 0.25 + i * 0.12 })} />)}
      <text x="360" y="300" textAnchor="middle" fontSize="11" fontFamily="monospace" style={f(M)}>SQS</text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <path d={`M 380 220 C 420 220, 420 ${100 + i * 80}, 450 ${100 + i * 80}`} style={st(B, { strokeOpacity: 0.55, strokeWidth: 1.2 })} className="edge-flow" />
          <rect x="450" y={80 + i * 80} width="110" height="40" rx="10" style={card(B, 0.6)} />
          <text x="505" y={105 + i * 80} textAnchor="middle" fontSize="13" fontFamily="monospace" style={f(I)}>λ {["telemetry", "commands", "config", "state"][i]}</text>
        </g>
      ))}
    </g>
  );
}

function Rag() {
  const pts = Array.from({ length: 70 }, (_, i) => {
    const a = (i * 137.5 * Math.PI) / 180, r = 18 + Math.sqrt(i) * 17;
    // Node and the browser disagree on the last digits of sin/cos. A fixed
    // decimal string keeps the server HTML identical to the client render.
    return { x: (400 + Math.cos(a) * r).toFixed(2), y: (220 + Math.sin(a) * r * 0.8).toFixed(2), hot: i % 9 === 0 };
  });
  return (
    <g>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(${60 + i * 16} ${100 + i * 22})`}>
          <rect width="140" height="180" rx="12" style={card(fg(14))} />
          {[0, 1, 2, 3, 4, 5, 6].map((l) => <rect key={l} x="18" y={24 + l * 20} width={l % 3 === 2 ? 70 : 104} height="6" rx="3" style={f(i === 2 && l < 3 ? A : fg(12), { fillOpacity: i === 2 && l < 3 ? 0.75 : 1 })} />)}
        </g>
      ))}
      {[0, 1, 2].map((i) => <path key={i} d={`M 232 ${190 + i * 30} C 290 ${190 + i * 30}, 300 220, 340 220`} style={st("url(#l-rag)", { strokeWidth: 1.2, strokeOpacity: 0.6 })} className="edge-flow" />)}
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.hot ? 3.4 : 2} style={f(p.hot ? A : B, { fillOpacity: p.hot ? 1 : 0.45 })} />)}
      <circle cx="400" cy="220" r="26" style={{ fill: BG, stroke: A, strokeOpacity: 0.8 }}>
        <animate attributeName="r" values="24;30;24" dur="3s" repeatCount="indefinite" />
      </circle>
      <text x="400" y="224" textAnchor="middle" fontSize="11" fontFamily="monospace" style={f(A)}>query</text>
      <text x="400" y="400" textAnchor="middle" fontSize="11" fontFamily="monospace" style={f(M)}>pgvector · semantic retrieval</text>
    </g>
  );
}

function Health() {
  return (
    <g fontFamily="monospace">
      <text x="60" y="120" fontSize="13" style={f(M)}>API response · before</text>
      <rect x="60" y="138" width="480" height="34" rx="8" style={f(fg(6))} />
      <rect x="60" y="138" width="480" height="34" rx="8" style={f(D, { fillOpacity: 0.35 })} />
      <text x="520" y="160" textAnchor="end" fontSize="14" style={f(I)}>~10 s</text>
      <text x="60" y="232" fontSize="13" style={f(M)}>after · stored procedures + Redis</text>
      <rect x="60" y="250" width="480" height="34" rx="8" style={f(fg(6))} />
      <rect x="60" y="250" width="12" height="34" rx="6" style={f(A)}>
        <animate attributeName="width" values="480;12;12" keyTimes="0;0.35;1" dur="5s" repeatCount="indefinite" />
      </rect>
      <text x="90" y="272" fontSize="14" style={f(A)}>200 ms</text>
      <text x="60" y="350" fontSize="40" style={f(I)}>−98%</text>
      <g transform="translate(400 320)">
        {["JWT", "RBAC", "AUDIT"].map((t, i) => (
          <g key={t} transform={`translate(0 ${i * 30})`}>
            <rect width="130" height="22" rx="11" style={st(B, { strokeOpacity: 0.6 })} />
            <text x="65" y="15" textAnchor="middle" fontSize="11" style={f(B)}>{t}</text>
          </g>
        ))}
      </g>
    </g>
  );
}

function Frontend() {
  const blocks = [
    [60, 70, 220, 40], [60, 125, 100, 120], [175, 125, 105, 55], [175, 190, 105, 55], [60, 260, 220, 110],
    [320, 70, 220, 160], [320, 245, 105, 55], [435, 245, 105, 55], [320, 315, 220, 55],
  ];
  return (
    <g>
      {blocks.map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} rx="10" style={card(i === 5 ? W : fg(14), i === 5 ? 0.8 : 1)}>
          <animate attributeName="opacity" values="0.4;1;1" keyTimes="0;0.2;1" dur="4s" begin={`${i * 0.15}s`} repeatCount="indefinite" />
        </rect>
      ))}
      <rect x="340" y="92" width="80" height="8" rx="4" style={f(W, { fillOpacity: 0.75 })} />
      <rect x="340" y="110" width="150" height="6" rx="3" style={f(fg(16))} />
      <rect x="340" y="190" width="70" height="24" rx="12" style={f(W, { fillOpacity: 0.85 })} />
      <text x="300" y="410" textAnchor="middle" fontSize="11" fontFamily="monospace" style={f(M)}>&lt;ComponentLibrary /&gt; · Next.js SSR</text>
    </g>
  );
}
