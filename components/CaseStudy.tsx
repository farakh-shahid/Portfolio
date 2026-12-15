"use client";

import { AlertTriangle, ArrowDown, ArrowLeft, ArrowRight, BookOpen, Check, Layers, Maximize2, Minus, RotateCcw } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import AiEvidence from "@/components/AiEvidence";
import Segmented from "@/components/ui/Segmented";
import Showcase from "@/components/demos/Showcase";
import { DEMOS, DemoModal, preloadDemos } from "@/components/demos/ProjectDemo";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import ArchDiagram, { StatusBadge } from "@/components/sections/ArchDiagram";
import ProjectArt from "@/components/sections/ProjectArt";
import { architectures, projects, protoSlugs, prototypes } from "@/lib/content";
import { keep, visible } from "@/lib/sample";
import { SampleTag, T } from "@/components/ui/Sample";

export { SampleTag, T };

type Props =
  | { slug: string; mode: "overlay"; onNav: (slug: string) => void; onClose: () => void }
  | { slug: string; mode: "page" };

/** The full case study: shared by the overlay transition on the home page and the indexable /work/<slug> page. */
export default function CaseStudy(props: Props) {
  const i = projects.findIndex((p) => p.slug === props.slug);
  const p = projects[i];
  if (!p) return null;
  const next = projects[(i + 1) % projects.length];
  const cs = p.caseStudy;
  const archList = [p.archId, ...(p.archMore ?? [])].map((id) => architectures.find((a) => a.id === id)).filter((a): a is (typeof architectures)[number] => !!a);
  const [archSel, setArchSel] = useState(archList[0]?.id ?? "");
  const arch = archList.find((a) => a.id === archSel) ?? archList[0];
  const archWrap = useRef<HTMLDivElement>(null);
  const archSwap = useRef(false);
  // Switching diagrams: fade the current one out, hold its height, then ease the next one in.
  const switchArch = (id: string) => {
    if (id === archSel) return;
    const el = archWrap.current;
    if (!el || prefersReducedMotion()) return setArchSel(id);
    gsap.killTweensOf(el);
    gsap.set(el, { height: el.offsetHeight, overflow: "hidden" });
    gsap.to(el, {
      opacity: 0, y: 12, filter: "blur(6px)", duration: 0.4, ease: "power2.inOut",
      onComplete: () => { archSwap.current = true; setArchSel(id); },
    });
  };
  useEffect(() => {
    const el = archWrap.current;
    if (!el || !archSwap.current) return;
    archSwap.current = false;
    const from = el.offsetHeight;
    gsap.set(el, { height: "auto" });
    const to = el.offsetHeight;
    gsap.set(el, { height: from });
    gsap.to(el, { height: to, duration: 0.55, ease: "power3.inOut", onComplete: () => gsap.set(el, { clearProps: "height,overflow" }) });
    gsap.fromTo(el, { opacity: 0, y: 12, filter: "blur(6px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, delay: 0.1, ease: "power3.out", clearProps: "filter,transform,opacity" });
  }, [archSel]);
  const constraints = keep(cs.constraints);
  const rollout = keep(cs.rollout);
  const monitoring = keep(cs.monitoring);
  const differently = keep(cs.differently);
  const depth_ = keep(p.aiDepth, (d) => d.body);
  const incident = cs.incident && visible(cs.incident.what) ? cs.incident : undefined;
  const evidence = p.aiEvidence;

  const [depth, setDepth, bar, panels, anchor] = useDepth(props.mode);
  // The project's product prototypes (if any), shown right under the outcomes.
  // Project-specific products first, then the shared admin dashboard.
  const uis = prototypes.filter((u) => protoSlugs(u).includes(p.slug) && DEMOS[u.id]).sort((a, b) => protoSlugs(a).length - protoSlugs(b).length);
  const [uiId, setUiId] = useState(uis[0]?.id ?? "");
  const ui = uis.find((u) => u.id === uiId) ?? uis[0];
  const [uiOpen, setUiOpen] = useState(false);
  const [uiScreen, setUiScreen] = useState<string | undefined>(undefined);
  useEffect(() => { if (uis.length) preloadDemos(); }, [uis.length]);

  let n = 0;
  const num = () => String(++n).padStart(2, "0");
  const deepTitles = [
    "Context",
    "Challenge",
    constraints.length && "Constraints",
    arch && "Architecture",
    "Decisions & trade-offs",
    depth_.length && (p.depthTitle ? "Engineering depth" : "AI depth"),
    evidence && (evidence.artefacts?.length ? (p.depthTitle ? "Numbers & flows" : "Design artefacts") : "In numbers"),
    (rollout.length || monitoring.length) && "Rollout & monitoring",
    incident && "What went wrong",
    "Role",
    "Results",
    differently.length && "Hindsight",
  ].filter(Boolean) as string[];
  const words = JSON.stringify(p.caseStudy).split(/\s+/).length + JSON.stringify(p.aiDepth ?? []).split(/\s+/).length;
  const readMins = Math.max(3, Math.round(words / 200) + (arch ? 2 * archList.length : 0));

  const back =
    props.mode === "overlay" ? (
      <button type="button" onClick={props.onClose} className="ov-in mb-10 flex items-center gap-2 font-mono text-xs text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> All projects</button>
    ) : (
      <a href="/#projects" className="ov-in mb-10 flex w-fit items-center gap-2 font-mono text-xs text-muted hover:text-ink"><ArrowLeft className="h-4 w-4" /> All projects</a>
    );

  return (
    <article className="pb-24">
      <header className="relative overflow-hidden border-b hairline">
        <div className="pointer-events-none absolute inset-y-0 right-0 w-full opacity-40 md:w-[55%]"><ProjectArt kind={p.art} /></div>
        <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/85 to-bg/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-bg to-transparent" />
        <div className="container-x relative pb-16 pt-24 sm:pt-28">
          {back}
          <p className="ov-in font-mono text-sm text-accent">Case study {p.index} · {p.company} · {p.period}</p>
          {props.mode === "page" ? (
            <h1 className="ov-in mt-5 max-w-5xl text-[clamp(40px,7vw,104px)] font-semibold leading-[0.95] tracking-[-0.055em]">{p.title}</h1>
          ) : (
            <h2 className="ov-in mt-5 max-w-5xl text-[clamp(40px,7vw,104px)] font-semibold leading-[0.95] tracking-[-0.055em]">{p.title}</h2>
          )}
          <p className="ov-in serif-accent mt-5 text-[clamp(22px,2.4vw,34px)] text-ink/85">{p.tagline}</p>
          <dl className="ov-in mt-12 grid max-w-4xl gap-6 sm:grid-cols-3">
            <div><dt className="font-mono text-[11px] text-dim">ROLE</dt><dd className="mt-2 text-sm">{p.role}</dd></div>
            <div><dt className="font-mono text-[11px] text-dim">COMPANY</dt><dd className="mt-2 text-sm">{p.company}</dd></div>
            <div><dt className="font-mono text-[11px] text-dim">STACK</dt><dd className="mt-2 text-sm text-muted">{p.stack.join(", ")}</dd></div>
          </dl>
          {p.status ? (
            <ul className="ov-in mt-8 flex flex-wrap gap-2" aria-label="Delivery status">
              {p.status.map((st) => (
                <li key={st.label} className="glass flex items-center gap-2 rounded-full px-3 py-1.5 text-sm">{st.label}<StatusBadge state={st.state} /></li>
              ))}
            </ul>
          ) : null}
        </div>
      </header>

      <div className="container-x">
        <div className="ov-in mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border hairline bg-fg/[0.08] sm:grid-cols-3">
          {p.outcomes.map((o) => (
            <div key={o.label} className="flex items-baseline gap-4 bg-bg-2 p-6 sm:block sm:p-10">
              <p className="font-mono text-[clamp(28px,4.4vw,64px)] font-medium tracking-[-0.05em] text-accent">{o.value}</p>
              <p className="mt-2 text-sm text-muted">{o.label}</p>
            </div>
          ))}
        </div>

        {ui ? (
          <section className="ov-in mt-12" aria-labelledby={`ui-${p.slug}`}>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="eyebrow">{uis.length > 1 ? "The interfaces" : "The interface"}</p>
                <h2 id={`ui-${p.slug}`} className="mt-2 text-[clamp(22px,2.4vw,30px)] font-semibold tracking-[-0.03em]">{ui.name}</h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">{ui.blurb} A fictional product with sample data, designed to show how I&rsquo;d build this kind of interface.</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {uis.length > 1 ? (
                  <Segmented label="Which product" options={uis.map((u) => ({ id: u.id, label: u.product }))} value={ui.id} onChange={(v) => { setUiScreen(undefined); setUiId(v); }} />
                ) : null}
                <button type="button" onClick={() => setUiOpen(true)} className="flex items-center gap-2 rounded-full border border-fg/15 px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent">
                  <Maximize2 className="h-4 w-4" /> Open full screen
                </button>
              </div>
            </div>
            <Showcase key={ui.id} id={ui.id} stack={ui.stack ?? p.stack} screenStack={ui.screenStack} tab={ui.tabs?.[p.slug]} onScreen={setUiScreen} onExpand={(s) => { setUiScreen(s); setUiOpen(true); }} />
            {uiOpen ? <DemoModal name={DEMOS[ui.id].name} url={DEMOS[ui.id].url} C={DEMOS[ui.id].C} screens={DEMOS[ui.id].screens} tab={uiScreen ?? ui.tabs?.[p.slug]} onClose={() => setUiOpen(false)} /> : null}
          </section>
        ) : null}

        <div ref={anchor} aria-hidden="true" className={props.mode === "page" ? "scroll-mt-24" : "scroll-mt-4"} />
        <div ref={bar} className={`ov-in sticky z-30 mt-10 flex flex-wrap items-center gap-3 ${props.mode === "page" ? "top-20 scroll-mt-20" : "top-3 scroll-mt-3"}`}>
          <Segmented
            label="Reading depth"
            size="md"
            className="bg-bg/90 shadow-[var(--nav-shadow)] backdrop-blur-xl"
            value={depth}
            onChange={setDepth}
            options={[
              { id: "summary", label: <><BookOpen className="h-4 w-4" /> Summary <span className="font-mono text-[10px] opacity-70">1 min</span></> },
              { id: "deep", label: <><Layers className="h-4 w-4" /> Deep dive <span className="font-mono text-[10px] opacity-70">{readMins} min</span></> },
            ]}
          />
        </div>

        <div ref={panels}>
          <div data-panel="summary" hidden={depth !== "summary"}>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              <SummaryCard k="The problem" icon="01">
                <p className="leading-relaxed text-ink/90">{cs.context}</p>
                <p className="mt-3 flex gap-3 leading-relaxed text-muted"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-warm" />{cs.challenge[0]}</p>
              </SummaryCard>
              <SummaryCard k="My role" icon="02">
                <p className="font-semibold text-ink">{p.role}</p>
                <ul className="mt-3 space-y-2">{cs.contributions.slice(0, 3).map((c) => <li key={c} className="flex gap-2.5 text-sm leading-relaxed text-ink/85"><ArrowRight className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" />{c}</li>)}</ul>
              </SummaryCard>
              <SummaryCard k="The outcome" icon="03">
                <ul className="space-y-3">{cs.results.slice(0, 3).map((r) => <li key={r} className="text-[17px] font-medium leading-snug tracking-[-0.01em]">{r}</li>)}</ul>
              </SummaryCard>
            </div>

            <button
              type="button"
              onClick={() => setDepth("deep")}
              className="group mt-4 flex w-full flex-col gap-6 rounded-3xl border border-accent/30 bg-accent/[0.04] p-7 text-left transition-colors hover:border-accent/60 hover:bg-accent/[0.07] sm:flex-row sm:items-center sm:justify-between sm:p-9"
            >
              <span>
                <span className="font-mono text-[11px] text-accent">DEEP DIVE · {readMins} MIN READ</span>
                <span className="mt-2 block text-[clamp(22px,2.4vw,30px)] font-semibold tracking-[-0.03em]">The full engineering story</span>
                <span className="mt-3 flex flex-wrap gap-1.5">
                  {deepTitles.map((t) => <span key={t} className="rounded-full border border-fg/10 px-2.5 py-1 text-xs text-muted">{t}</span>)}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2 self-start rounded-full bg-accent px-5 py-3 text-sm font-semibold text-bg sm:self-center">
                Read the deep dive <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
              </span>
            </button>
          </div>

          <div data-panel="deep" hidden={depth !== "deep"}>
          <Block n={num()} title="Context"><p className="text-xl leading-relaxed text-ink/90">{cs.context}</p></Block>
          <Block n={num()} title="The challenge">
            <ul className="space-y-4">{cs.challenge.map((c) => <li key={c} className="flex gap-4 text-lg leading-relaxed text-ink/85"><span className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-warm" />{c}</li>)}</ul>
          </Block>
          {constraints.length ? (
            <Block n={num()} title="Constraints">
              <ul className="grid gap-3 sm:grid-cols-2">{constraints.map((c) => <li key={c} className="glass rounded-2xl p-5 leading-relaxed text-ink/85"><T s={c} /></li>)}</ul>
            </Block>
          ) : null}

          {arch ? (
            <section className="ov-in mt-24">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-xs text-dim">{num()}</p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">Interactive architecture</h3>
                </div>
                <p key={arch.id} className="fade-soft max-w-lg text-sm leading-relaxed text-muted">{arch.summary} Select a component to see what it does and why it exists.</p>
              </div>
              {archList.length > 1 ? (
                <div className="mb-6">
                  <Segmented label="Which system" options={archList.map((a) => ({ id: a.id, label: a.tab }))} value={arch.id} onChange={switchArch} />
                </div>
              ) : null}
              <div ref={archWrap}>
                <ArchDiagram key={arch.id} sys={arch} compact />
              </div>
            </section>
          ) : null}

          <Block n={num()} title="Decisions & trade-offs">
            <div className="grid gap-4 md:grid-cols-2">
              {cs.decisions.map((d, k) => (
                <div key={d.title} className="glass flex flex-col rounded-3xl p-7">
                  <p className="font-mono text-xs text-accent">DECISION {String(k + 1).padStart(2, "0")}</p>
                  <h4 className="mt-3 text-xl font-semibold tracking-[-0.02em]">{d.title}</h4>
                  <p className="mt-3 leading-relaxed text-muted">{d.body}</p>
                  {d.options?.length ? (
                    <div className="mt-5 border-t hairline pt-4">
                      <p className="font-mono text-[10px] text-dim">OPTIONS CONSIDERED</p>
                      <ul className="mt-2 space-y-1.5 text-sm">
                        {d.options.map((o) => {
                          const chosen = /\(chosen\)/i.test(o);
                          return (
                            <li key={o} className={`flex gap-2 ${chosen ? "text-ink" : "text-muted"}`}>
                              {chosen ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> : <Minus className="mt-0.5 h-4 w-4 shrink-0 text-dim" />}
                              {o.replace(/\s*\(chosen\)/i, "")}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}
                  {d.cost ? <p className="mt-4 rounded-xl bg-warm/10 px-3 py-2 text-sm text-ink/85"><span className="font-semibold text-warm">Cost: </span><T s={d.cost} /></p> : null}
                </div>
              ))}
            </div>
          </Block>

          {depth_.length ? (
            <Block n={num()} title={p.depthTitle ?? "AI engineering depth"}>
              <dl className="divide-y divide-fg/[0.08] border-y hairline">
                {depth_.map((d) => (
                  <div key={d.label} className="grid gap-2 py-5 sm:grid-cols-[180px_1fr] sm:gap-6">
                    <dt className="flex flex-wrap items-center gap-2 font-semibold">{d.label}{d.state ? <StatusBadge state={d.state} /> : null}</dt>
                    <dd className="leading-relaxed text-ink/85"><T s={d.body} /></dd>
                  </div>
                ))}
              </dl>
            </Block>
          ) : null}

          {evidence ? (
            <Block n={num()} title={evidence.heading} wide>
              <AiEvidence ev={evidence} />
            </Block>
          ) : null}

          {rollout.length || monitoring.length ? (
            <Block n={num()} title="Rollout & monitoring">
              <div className="grid gap-6 md:grid-cols-2">
                {rollout.length ? <List title="How it shipped" items={rollout} /> : null}
                {monitoring.length ? <List title="How it was watched" items={monitoring} /> : null}
              </div>
            </Block>
          ) : null}

          {incident ? (
            <Block n={num()} title="What went wrong">
              <div className="glass rounded-3xl p-7">
                <p className="flex gap-3 text-lg leading-relaxed"><AlertTriangle className="mt-1 h-5 w-5 shrink-0 text-warm" /><span><T s={incident.what} /></span></p>
                <p className="mt-4 flex gap-3 leading-relaxed text-muted"><Check className="mt-1 h-5 w-5 shrink-0 text-accent" /><span><T s={incident.handling} /></span></p>
              </div>
            </Block>
          ) : null}

          <Block n={num()} title="My role & contributions">
            <ul className="space-y-3">{cs.contributions.map((c) => <li key={c} className="flex gap-3 text-lg leading-relaxed text-ink/85"><ArrowRight className="mt-1.5 h-4 w-4 shrink-0 text-accent" />{c}</li>)}</ul>
          </Block>
          <Block n={num()} title="Results">
            <ul className="space-y-4">{cs.results.map((r) => <li key={r} className="text-[clamp(20px,2vw,28px)] font-medium leading-snug tracking-[-0.02em]">{r}</li>)}</ul>
          </Block>
          {differently.length ? (
            <Block n={num()} title="What I'd do differently">
              <ul className="space-y-3">{differently.map((d) => <li key={d} className="flex gap-3 text-lg leading-relaxed text-ink/85"><RotateCcw className="mt-1.5 h-4 w-4 shrink-0 text-accent-2" /><span><T s={d} /></span></li>)}</ul>
            </Block>
          ) : null}
          </div>
        </div>

        {props.mode === "overlay" ? (
          <button type="button" onClick={() => props.onNav(next.slug)} className="group mt-24 flex w-full items-center justify-between gap-6 rounded-[28px] border hairline p-8 text-left transition-colors hover:border-accent/50 hover:bg-fg/[0.02] sm:p-12">
            <NextLabel index={next.index} title={next.title} />
          </button>
        ) : (
          <a href={`/work/${next.slug}/`} className="group mt-24 flex w-full items-center justify-between gap-6 rounded-[28px] border hairline p-8 text-left transition-colors hover:border-accent/50 hover:bg-fg/[0.02] sm:p-12">
            <NextLabel index={next.index} title={next.title} />
          </a>
        )}
      </div>
    </article>
  );
}

function NextLabel({ index, title }: { index: string; title: string }) {
  return (
    <>
      <span>
        <span className="font-mono text-xs text-dim">Next case study · {index}</span>
        <span className="mt-3 block text-[clamp(26px,3.4vw,48px)] font-semibold tracking-[-0.04em]">{title}</span>
      </span>
      <ArrowRight className="h-8 w-8 shrink-0 text-accent transition-transform duration-500 group-hover:translate-x-2" />
    </>
  );
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <p className="font-mono text-[11px] text-dim">{title.toUpperCase()}</p>
      <ul className="mt-3 space-y-3">{items.map((t) => <li key={t} className="flex gap-3 leading-relaxed text-ink/85"><span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" /><span><T s={t} /></span></li>)}</ul>
    </div>
  );
}

function Block({ n, title, children, wide = false }: { n: string; title: string; children: ReactNode; wide?: boolean }) {
  return (
    <section className={`ov-in mt-24 grid grid-cols-1 gap-6 ${wide ? "" : "lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-16"}`}>
      <div>
        <p className="font-mono text-xs text-dim">{n}</p>
        <h3 className="mt-2 text-2xl font-semibold tracking-[-0.03em]">{title}</h3>
      </div>
      <div className={wide ? "min-w-0" : "min-w-0 max-w-3xl"}>{children}</div>
    </section>
  );
}

function SummaryCard({ k, icon, children }: { k: string; icon: string; children: ReactNode }) {
  return (
    <div className="dd-in glass flex flex-col rounded-3xl p-7">
      <p className="flex items-center gap-3 font-mono text-[11px] text-dim"><span className="text-accent">{icon}</span>{k.toUpperCase()}</p>
      <div className="mt-4">{children}</div>
    </div>
  );
}

type Depth = "summary" | "deep";
const DEPTH_KEY = "mf-cs-depth";

/**
 * Reading depth for case studies. Summary is the recruiter view; Deep dive is the full story.
 * The choice is remembered for the session. Switching fades the old view out, staggers the new
 * one in, and (going deeper) brings the start of the deep dive to the top of the reader.
 */
function useDepth(mode: "overlay" | "page") {
  const [depth, setDepthState] = useState<Depth>("summary");
  const bar = useRef<HTMLDivElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  const panels = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const busy = useRef(false);

  useEffect(() => {
    try {
      const v = sessionStorage.getItem(DEPTH_KEY);
      if (v === "deep" || v === "summary") setDepthState(v);
    } catch {
      /* storage unavailable */
    }
  }, []);

  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const panel = panels.current?.querySelector<HTMLElement>(`[data-panel="${depth}"]`);
    if (!panel || prefersReducedMotion()) return;
    const kids = panel.querySelectorAll<HTMLElement>(":scope > *, :scope .dd-in");
    gsap.fromTo(kids, { opacity: 0, y: 28 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "expo.out", clearProps: "opacity,transform" });
  }, [depth]);

  const setDepth = (v: Depth) => {
    if (v === depth || busy.current) return;
    try {
      sessionStorage.setItem(DEPTH_KEY, v);
    } catch {
      /* storage unavailable */
    }
    const current = panels.current?.querySelector<HTMLElement>(`[data-panel="${depth}"]`);
    const swap = () => {
      busy.current = false;
      setDepthState(v);
      if (current) gsap.set(current, { clearProps: "opacity,transform" });
      // If the reader had scrolled past the start of the case study body, bring it back to the top
      // (the sticky bar itself can't be measured for this — it is always "on screen").
      requestAnimationFrame(() => {
        const a = anchor.current;
        if (!a) return;
        const top = a.getBoundingClientRect().top;
        if (top < (mode === "page" ? 80 : 10)) a.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      });
    };
    if (!current || prefersReducedMotion()) return swap();
    busy.current = true;
    gsap.to(current, { opacity: 0, y: -12, duration: 0.25, ease: "power2.in", onComplete: swap });
  };

  return [depth, setDepth, bar, panels, anchor] as const;
}
