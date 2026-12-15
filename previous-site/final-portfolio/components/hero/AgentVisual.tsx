"use client";

import { Check, Database, FileText, ShieldCheck, Sparkles, User, Wrench } from "lucide-react";
import { useEffect, useState } from "react";
import { prefersReducedMotion } from "@final/lib/gsap";

/**
 * Hero visual: an in-app AI agent session that ends in a human approval.
 * Mirrors the AI Platform design (registry → approval → audit). The approval step is designed,
 * not yet built — the badge in the corner says so.
 */
const STEPS = [
  { kind: "user", text: "Mark site 104's inverter batch as serviced and notify the field team." },
  { kind: "tool", icon: Database, text: "Retrieved tenant context", meta: "tenant-scoped" },
  { kind: "tool", icon: Wrench, text: "Resolved tool records.update", meta: "registry ✓ role ✓" },
  { kind: "approval" },
  { kind: "approved" },
  { kind: "tool", icon: FileText, text: "Audit entry written", meta: "prompt · args · approver" },
  { kind: "agent", text: "Done — 3 records updated and the field team notified. Here's what changed." },
] as const;

export default function AgentVisual() {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      setN(STEPS.length);
      return;
    }
    const delay = n === 0 ? 700 : n === 3 ? 2200 : n >= STEPS.length ? 4200 : 1300;
    const t = setTimeout(() => setN((v) => (v >= STEPS.length ? 0 : v + 1)), delay);
    return () => clearTimeout(t);
  }, [n]);

  const shown = STEPS.slice(0, n);
  const approved = n >= 5;

  return (
    <div className="flex h-full flex-col px-5 pb-16 pt-12 sm:px-7">
      <div className="flex items-center justify-between rounded-2xl border hairline bg-panel/70 px-4 py-3">
        <span className="flex items-center gap-2 text-sm font-semibold"><Sparkles className="h-4 w-4 text-warm" /> Records assistant</span>
        <span className="flex items-center gap-1.5 font-mono text-[10px] text-dim"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" /> shared AI Core</span>
      </div>

      <div className="mt-4 flex flex-1 flex-col justify-end gap-2.5 overflow-hidden">
        {shown.map((s, i) => {
          if (s.kind === "user")
            return (
              <div key={i} className="hv-in ml-auto flex max-w-[85%] items-start gap-2">
                <p className="rounded-2xl rounded-tr-sm bg-accent px-4 py-2.5 text-[13.5px] leading-snug text-bg">{s.text}</p>
                <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full border hairline"><User className="h-3.5 w-3.5 text-muted" /></span>
              </div>
            );
          if (s.kind === "tool") {
            const Icon = s.icon;
            return (
              <div key={i} className="hv-in flex items-center gap-2.5 pl-1 font-mono text-[11.5px] text-muted">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-accent/12 text-accent"><Icon className="h-3 w-3" /></span>
                <span className="text-ink/80">{s.text}</span>
                <span className="hidden text-dim sm:inline">· {s.meta}</span>
                <Check className="h-3.5 w-3.5 text-accent" />
              </div>
            );
          }
          if (s.kind === "approval")
            return (
              <div key={i} className={`hv-in rounded-2xl border-2 p-4 transition-colors duration-500 ${approved ? "border-accent/50 bg-accent/[0.05]" : "border-warm/60 bg-warm/[0.06]"}`}>
                <p className={`flex items-center gap-2 font-mono text-[10.5px] ${approved ? "text-accent" : "text-warm"}`}>
                  <ShieldCheck className="h-3.5 w-3.5" /> {approved ? "APPROVED BY OPS LEAD" : "WAITING FOR APPROVAL · WRITE ACTION"}
                </p>
                <p className="mt-2 text-[13.5px] font-semibold">Update 3 records · notify field team</p>
                <p className="mt-1 font-mono text-[11px] text-muted">status: open → serviced · scope: records:write</p>
                <div className="mt-3 flex gap-2">
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold transition-all duration-300 ${approved ? "bg-accent text-bg" : "bg-fg/[0.06] text-ink hv-glow"}`}>{approved ? "✓ Approved" : "Approve"}</span>
                  <span className={`rounded-full border border-fg/10 px-3 py-1 text-xs text-muted transition-opacity ${approved ? "opacity-30" : ""}`}>Edit</span>
                  <span className={`rounded-full border border-fg/10 px-3 py-1 text-xs text-muted transition-opacity ${approved ? "opacity-30" : ""}`}>Reject</span>
                </div>
              </div>
            );
          if (s.kind === "approved") return null;
          return (
            <div key={i} className="hv-in flex max-w-[88%] items-start gap-2">
              <span className="mt-1 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-warm/15"><Sparkles className="h-3.5 w-3.5 text-warm" /></span>
              <p className="rounded-2xl rounded-tl-sm border hairline bg-panel/80 px-4 py-2.5 text-[13.5px] leading-snug text-ink/90">{s.text}</p>
            </div>
          );
        })}
        {n > 0 && n < STEPS.length && n !== 3 && n !== 4 ? (
          <div className="flex items-center gap-1 pl-2" aria-hidden="true">
            {[0, 1, 2].map((k) => <span key={k} className="h-1.5 w-1.5 animate-bounce rounded-full bg-dim" style={{ animationDelay: `${k * 0.12}s` }} />)}
          </div>
        ) : null}
      </div>
    </div>
  );
}
