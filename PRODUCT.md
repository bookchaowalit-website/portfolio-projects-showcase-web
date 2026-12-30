# Projects Showcase — Product truth

> Inferred from the code and copy (no user interview). Checked against the portfolio card claims review
> (`portfolio-site-web/docs/audits/CARD-CLAIMS-REVIEW-2026-10.md`, row `projects-showcase`) on 2026-10-23.

## What it is

A showcase of two generic sample project records (data/projects.json: "Portfolio Site" and "API Server") shown as cards, with search and an All/Featured view.

## Who it is for

A portfolio visitor who wants to see a calm way to present a few projects.

## What works today

1. Read each record as a card: name, featured or supporting, description, technologies.
2. Search name, description or technology; switch between All and Featured. When nothing matches, the page says so and offers a way back to all records.
3. Copy the `/api/mcp` endpoint URL.
4. `/api/mcp` answers JSON-RPC with `get_all`, `get_by_id` and `search` over the same two records (the three tools the page lists), plus a GET catalog; unknown tools and methods get JSON-RPC errors.
5. Front-end and server errors go to Sentry (no tracing; user and request fields are removed, free text is not searched) when `NEXT_PUBLIC_SENTRY_DSN` is set.

## What does not work (and must not be claimed)

- No configurable showcase generator, themes, logo uploads, galleries, embedded demos or setup-time claims (removed from the portfolio card in the 2026-10 review).
- The two records are placeholders, not the real project list (that lives on bookchaowalit.com, portfolio-site-web).
- No editing or storage.

## Live URL and deploy state

- Live: https://projects-showcase.bookchaowalit.com (HTTP 200 on 2026-10-23).
- The Vercel project `bookchaowalit-projects-showcase-frontend` is Git-linked to this repository, production branch `main`: a push to `main` starts a production deploy. Verified 2026-11-28 via the Vercel API: production was at commit `354e5ef` (deployed via Vercel Git). CI and the Vercel deploy run separately. `NEXT_PUBLIC_SENTRY_DSN` is already set on the Vercel project (Sentry project `portfolio-projects-showcase-web`, org `personal-yu0`).

## Boundaries

- Browser-only apart from the stateless, read-only `/api/mcp` route.

## Known limits

- "Show all records" in the empty state is a plain link to `/`: the search field can keep the edited text and focus is
  not moved back to it.
