# Muhammad Farrukh — Portfolio

A dark, animated portfolio for a Technical Lead / Senior Full-Stack & AI Engineer.
Built with **Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · GSAP + ScrollTrigger + SplitText · Lenis · lucide-react**.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export → ./out
npm start          # serves ./out locally
```

Requires Node 18.18+ (tested on Node 22). TypeScript is pinned to v5 because Next 15 does not yet support TypeScript 7.

## Deploy

The site is a static export (`output: "export"` in `next.config.mjs`), so the `out/` folder can go anywhere:

- **Vercel**: import the repo; it detects Next.js automatically.
- **Netlify / Cloudflare Pages**: build command `npm run build`, publish directory `out`.
- **AWS S3 + CloudFront**: `aws s3 sync out/ s3://your-bucket --delete`, then invalidate CloudFront.

## Contact form

"Send a message" in the Contact section opens an animated form (topic, name, email, company, message).

1. Create a free form at https://formspree.io and copy its endpoint, e.g. `https://formspree.io/f/abcdwxyz`.
2. Either set `NEXT_PUBLIC_FORM_ENDPOINT` in your host's environment variables (then redeploy), or paste it into `formEndpoint` in `lib/content.ts`.
3. Send yourself a test message. Formspree asks you to confirm the form the first time.

Until an endpoint is set, "Send" opens the visitor's email app with the message already filled in, so the form never dead-ends. A hidden `_gotcha` field filters most spam bots, and messages arrive with the topic in the subject and Reply-To set to the sender.

## SEO, sharing and case-study pages

**Search and social cards**
- Every page has a title, a description, a canonical URL, Open Graph and Twitter tags, and a 1200×630 social card.
- Social cards live in `public/og/`. Regenerate them with `python scripts/render-og.py`; the text comes from `scripts/og-cards.json`.
- A JSON-LD `Person` is included site-wide, plus an `Article` on each case-study page.
- `sitemap.xml` and `robots.txt` are generated at build time.
- **Set `NEXT_PUBLIC_SITE_URL`** (for example `https://yourname.dev`) in your host's environment so absolute URLs are correct.

**Case-study pages**
- Every case study is a real, indexable page at `/work/<slug>/`.
- On the home page, *View case study* still opens the animated overlay, and the address bar changes to `/work/<slug>/` so a shared link opens the standalone page.
- The hosted preview build sets `NEXT_PUBLIC_HASH_ROUTES=1` and uses `#case-<slug>` instead.

**Placeholders**
- Strings beginning with `SAMPLE: ` show a dashed *Sample* tag.
- `siteSettings.showPlaceholders = false` hides every one of them.
- See `CONTENT-TODO.md` for the list of items to fill in.

**Scrolling**
- On desktop, the project index chips jump straight to any pinned slide, and *skip projects* jumps past the section.
- Smooth scrolling is a light Lenis setup; set `siteSettings.smoothScroll = "off"` to use native scrolling.

## Themes

There are two designed themes, both driven by CSS tokens in `app/globals.css`:

- **Midnight Signal** (dark): near-black with aqua and periwinkle light, glows and glass.
- **Porcelain Daylight** (light): cool porcelain, deep teal and cobalt, soft layered shadows and frosted white glass.

The switcher in the nav (`components/ui/ThemeToggle.tsx`) offers Light, System and Dark:

- It saves the choice to `localStorage` under the key `mf-theme`.
- It follows the OS setting while System is selected.
- It switches themes with a circular View Transition reveal, falling back to a cross-fade where that isn't supported.
- A tiny script in `<head>` (`lib/theme.ts`) applies the theme before the first paint, so the page never flashes the wrong one.

The canvas, SVG art and diagrams all read the same tokens.

## Theme studio (palette lab)

A **Theme studio** sits on top of the light/dark themes so you can try out colour identities on the real page.

**The palettes**
- There are 14 palettes in `lib/palettes.ts`: Signal (the default), Aurora Violet, Cobalt Night, Graphite Mono, Emerald Grove, Ember Forge, Deep Ocean, Rosé Gold, Nordic Frost, Neon Synth, Solar Flare, Copper & Moss, Quiet Precision and Aurora Glass (the last two come from design concepts 1 and 5).
- Each one is designed separately for dark and for light, and works with eight surface styles: Glass, Gradient edge, Solid, Soft, Tinted, Paper, Matte and Outline. Glass and Gradient edge have a five-step glass-strength slider (Barely frosted → Deep glass), and a corner style (Sharp, Rounded, Extra round) applies across panels and cards.
- Only the base colours are listed. Glows, glass, shadows and grid lines are derived from them and emitted as CSS at build time (`[data-palette][data-scheme]` rules).
- To add a palette, append an entry to that file.

**How to use it**
- Open it from the **palette button in the top bar** (next to Light / System / Dark; on phones too). The ‹ › stepper at the top of the panel and the `[` / `]` keys flip palettes while you scroll.
- The **panel** has appearance, surface style (plus the glass slider), corners, palette cards with dark and light miniatures, a ★ shortlist (cycle only your shortlisted palettes to compare them), and **Reset to default**.
- Choices are saved in `localStorage` (`mf-palette`, `mf-surface`, `mf-glass`, `mf-corners`, `mf-theme`, `mf-favs`) and applied before first paint.

**Shipping your final choice**
1. Set `DEFAULT_PALETTE` (and `DEFAULT_SURFACE`) in `lib/palettes.ts`.
2. Hide the studio from visitors with `siteSettings.themeStudio = false` in `lib/content.ts`.

## Edit the content

All text lives in **`lib/content.ts`**. Every fact is taken from the resume. Components only render it.

| What | Where in `lib/content.ts` |
| --- | --- |
| Name, email, LinkedIn, **GitHub** (empty = hidden), availability (empty = hidden) | `profile` |
| Hero rotating phrases | `rotatingWords` |
| Animated counters | `stats` |
| Engineering philosophy | `philosophy` |
| Expertise tabs | `expertise` |
| Project showcases and case studies | `projects` |
| Career timeline | `experience` |
| Interactive architecture diagrams (nodes on a 1000 × 460 grid; `status: "built" \| "designed"` shows badges) | `architectures` |
| Delivery status badges on a project | `projects[].status` |
| Resume section | `resumeSkills`, `education`, `compliance` |

To change the resume, replace `public/Muhammad-Farrukh-Resume.pdf` and `public/resume-preview.webp`. You can regenerate the preview with `pdftoppm -r 110 -f 1 -l 1 -png resume.pdf preview`, then convert it to WebP.

## Structure

```
app/
  layout.tsx          fonts (Geist, Geist Mono, Instrument Serif), metadata
  page.tsx            section order
  globals.css         design tokens (@theme), aurora, marquee, utilities
components/
  Providers.tsx       Lenis smooth scroll ⇄ GSAP ticker, overlay state, hash deep links
  Nav.tsx             sticky glass nav, active-section pill, scroll progress, animated mobile menu, Resume CTA
  overlays/Overlays.tsx  case-study and full-resume "pages" with transitions (#case-<slug>, #resume-full)
  sections/           Hero (+ HeroCanvas), About, Expertise, Projects (+ ProjectArt), Experience,
                      Architecture, Resume, Contact
  ui/                 Cursor, Magnetic, Counter, SectionHeading, BackToTop, Icons
lib/
  content.ts          all content
  gsap.ts             plugin registration
  useReveal.ts        scroll-triggered reveals for [data-reveal]
```

## Animation and interaction

- **Hero**: SplitText character entrance, a rotating capability line, and a parallax scroll-out. The live canvas architecture map shows data packets and lights up the node under the pointer.
- **About**: a scrubbed word-by-word reveal, counters that count up once, and a self-drawing career track.
- **Expertise**: interactive domain tabs with staggered skill chips and a marquee.
- **Projects**: a pinned horizontal-scroll showcase on desktop (≥1024px) with parallax art and a progress bar. Smaller screens get stacked cards.
- **Experience**: a timeline line drawn as you scroll, with nodes that light up.
- **Architecture**: four interactive diagrams with animated edges. Select a component to read the decision behind it. Phones get a step-list version.
- **Contact**: an aurora parallax background, a magnetic email CTA, and copy-to-clipboard.
- **Site-wide**: Lenis smooth scroll, custom cursor (fine pointers only), magnetic buttons, back-to-top progress ring, and active-section nav.

**Accessibility and performance:**
- Everything respects `prefers-reduced-motion`: Lenis is disabled and GSAP effects are skipped.
- The hero canvas pauses when it is off-screen.
- Overlays close with **Esc** and return focus to where it was.
- All content is in the HTML at build time, which helps SEO.

## Interactive engineering showcase

- **Hero proof strip** (`heroProof` in `lib/content.ts`): four headline numbers, each opening the case study (or section) that proves it.
- **Architecture diagrams** (`architectures`): besides `nodes`/`edges`, each system can define
  - `flows` — request replays: a packet travels hop by hop with narration (play, pause, step).
  - `edgeNotes` — throughput/latency labels drawn on connections.
  - `failures` — "What if it fails?" drills: impact, mitigation and the components that feel it.
  - `before` — the architecture it replaced, for a Before / After toggle.
- **Case studies** open in **Summary** (problem, role, outcome) with a **Deep dive** toggle for the full story. The reader's choice is remembered for the session.
- **AI evidence** (`aiEvidence` on a project): metrics plus design artefacts — code (JSON), sequence diagrams and trust boundaries.
- **Leadership evidence** (`leadershipEvidence`): team shape, operating rhythm and outcome cards under "How I lead".

## Hero visual options

The right-hand hero card has 13 concepts (`components/hero/`), in this order: **Edge to AI** (default — the path from 30,000+ devices to a governed AI layer and the team, with real numbers; each stage opens its case study), **Stack in 3D** (case-study technologies on three tilted orbits; keep `SKILLS` in `ConstellationVisual.tsx` in step with each project's `stack`), **Telemetry terrain**, **Particle morph**, **AI governance**, **Architecture evolution**, **C4 blueprint**, **Decision engine** (reads `adrs`), **Layer stack**, **Command center**, **Stack orbit**, **System map** and **AI agent**. Each visual has a plain-English heading and hint (`title` and `hint` in `HERO_VISUALS`). While `siteSettings.heroVisualSwitcher` is `true`, a switcher under the card lets you flip between them (the choice is remembered in this browser). To launch, set `siteSettings.heroVisual` to the one you want and `heroVisualSwitcher` to `false`.

## UI prototypes section

The **UI prototypes** section (`#interfaces`, after Featured projects) is a showcase carousel of **seven fictional products**. Each one is designed as if by a different company: its own name, logo mark, palette, typeface, navigation and layout. None of them uses the portfolio theme inside the window, and no two share a layout. The main window is fully interactive; two other screens of the same product sit behind it, and the related project's stack sits on a bar below. Use ‹ › or the dots (or the arrow keys) to switch products. "Open full screen" opens the product at full size (Esc closes it). Each case study shows its own product(s) under the outcomes ("The interface"), with a switch when a project has two. Every window is labelled "Fictional product · sample data". All names, people, patients, sites and numbers are invented: no client names, branding, addresses or confidential details.

| Product | Domain · related case study | Look | Layout & what you can do |
|---|---|---|---|
| **Tessera** | Admin dashboard template · all four case studies | Plus Jakarta Sans · light or dark, four accents | Classic admin layout on purpose: grouped sidebar (collapsible; light, dark or brand style), top bar with page search, notifications and a Customise drawer. Four dashboards (Energy, Meetings, AI platform, Hospital) with a 7D/30D/90D/12M range, KPI cards with count-up and sparklines, area/line, grouped and stacked bars, donut, gauge, heatmap, treemap, funnel and progress bars, legend toggles, card menus, an approval queue and sortable, searchable, paginated tables; a Charts gallery and a Tables page with bulk select. Each case study opens it on its own dashboard (`tabs` in `prototypes`) |
| **Heliograph** | Industrial IoT & energy · Solar IoT | IBM Plex Sans/Mono · light, navy, amber | Top nav, map-first. Fleet map with weather layers and a timeline; site view with sub-sites, operating-mode menu (sent → applied), array rows you can click for a controller drawer with ping; analytics (tracking bands, wind vs stow triggers, power; period and chart type); alert feed with severity filters, search, resolve |
| **Cadence** | AI meeting assistant · AI Meeting Intelligence | DM Sans · warm paper, violet + coral | Library rail with search across every meeting; meeting document with a speaker-coloured scrubber and live transcript; AI notes rail (summary, recommendations, actions with owners, decisions, risks, speaker share, tone), each jumping to the moment it was said; team insights |
| **Corpus** | Enterprise RAG · AI Meeting Intelligence | Space Grotesk + JetBrains Mono · black, lime / cyan / magenta | Query console and a 7-stage retrieval circuit with timings; chunks with BM25 / vector / rerank scores that re-rank live with the α and top-k sliders; a streamed grounded answer whose claims drop when their source leaves the context; source preview with the cited span; ingestion jobs; eval runs comparing two configs |
| **Relay** | Multi-agent orchestration · Governed AI SaaS | Sora + JetBrains Mono · indigo canvas | Icon rail and a graph canvas. Four scenarios: happy path, tool failure + retry, needs approval (approve or reject continues or ends the run), permission blocked. Agent inspector (model, tools with read/write/send, scope, events), a trace timeline, run history with filters, an approvals inbox |
| **Runway** | Release & reliability · Governed AI SaaS | Manrope · warm white, signal orange | Promotion board (dev → staging → prod); a gate list (build, unit, tenant-scope check, real-Postgres tests, RLS coverage, advisory AI review, build-before-migrate, canary, promote) with a live log terminal; a toggle that breaks RLS coverage so the deploy is blocked; error-budget burn per service; incident timelines with postmortem actions |
| **Meridian Chart** | Healthcare information system · Healthcare | Source Sans 3 · clinical navy, blue, teal | Persistent patient banner (allergies first, masked MRN that logs when revealed); tabs for summary, timeline, symptoms (record one and the chart updates), problems and allergies, medications (prescribing with allergy hard stops), labs (H/L flags, reference lines, trends), notes and care plan; a guided consultation review that signs a note; three fictional patients. AI observations sit in a separate hatched panel labelled "AI-generated · not medical advice · clinician review required". They summarise the recorded chart and never diagnose or recommend treatment |

Code: each product is one file in `components/products/` (`meridianData.ts` holds the fictional patients; Tessera's charts and table live in `components/products/tessera/ui.tsx`), with shared colour-explicit charts in `components/products/charts.tsx`. `components/demos/ProjectDemo.tsx` holds the registry (`DEMOS`), the window chrome and the full-screen modal; `Showcase.tsx` is the stage; `kit.tsx` has the props, the in-view hook and the scaler. Fonts are latin-only `@fontsource` imports, loaded only with their product. Card text and order live in `prototypes` in `lib/content.ts` (`slug` links a product to its case study); remove an entry to hide it. Products load only when on screen, and their timers pause off screen.
