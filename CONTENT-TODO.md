# Content to fill in or review

Two kinds of tagged text show on the site with a dashed tag. To hide all of them at once, set `siteSettings.showPlaceholders = false` in `lib/content.ts`.

- **Sample** (orange tag): placeholder — replace with real details, then delete the `SAMPLE: ` prefix.
- **Draft** (blue tag): written by Claude from your notes or from standard practice — review the wording, then delete the `DRAFT: ` prefix to make it final.

## Drafts to review (0)

All drafts were reviewed and rewritten to production standard on 14 Dec; none remain.

## Samples still needed (3)

| Line | Sample text to replace |
|---|---|
| 1277 | Farrukh turned a fragile pipeline into something the whole team trusts — and brought the team along while doing it. |
| 1278 | The clearest architecture reviews I've been part of. Decisions were written down, trade-offs were honest. |
| 1279 | He made our healthcare APIs fast without cutting a single corner on security. |

## Team shape counts

Per-discipline head counts are hidden until confirmed. Add `count` to every group in `leadershipEvidence.team.groups` (they must sum to `size`, 10) to show them.

## Please confirm

- **Meeting volume**: now 50–100 meeting transcripts a week everywhere on the site (your correction).
- **Trade-off wording**: the "Cost" lines on the decisions are Claude's reading of each choice (lines marked `// CONFIRM`).

## Also needed

- **Site URL**: set `NEXT_PUBLIC_SITE_URL` when you deploy (canonical links, sitemap, social cards).
- **GitHub URL**: `profile.github`.
- **AI Platform dates**: shown as a Futurenostics client project; add dates if you want them.
- **Testimonials**: 2–3 real recommendations, e.g. from LinkedIn (name, title, relationship).
