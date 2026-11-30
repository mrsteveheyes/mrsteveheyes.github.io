# Design

## Context

The posts machinery (content collection, Zod schema, per-post route, draft handling) already exists from the Astro migration. What is missing is the way in: a list page, a nav link, a feed. See proposal.md — Why.

## Goals / Non-Goals

**Goals:**
- A `/posts/` index listing every non-draft post newest-first, paginated at 10 per page.
- A **Posts** nav link in the shared chrome.
- An RSS 2.0 feed at `/posts/rss.xml` with channel metadata, absolute URLs, and one `<item>` per non-draft post (title, description, link, pubDate, guid).
- Autodiscovery via `<link rel="alternate" type="application/rss+xml">` in `Base.astro`'s `<head>`.

**Non-Goals:**
- Tags, categories, search, comments, reactions, analytics.
- Open Graph / Twitter Card / canonical URL metadata.
- Advent-specific theming or counters.
- Full post content in the feed. (That is the follow-up `2026-11-30-rss-full-content`.)

## Decisions

### D1: `@astrojs/rss` over hand-rolled XML

The library is Astro's official helper; it handles channel/item serialization, CDATA and the content:encoded namespace. Hand-rolling XML in a route is more code for the same output. One new dependency, called out in the proposal.

### D2: Feed URL at `/posts/rss.xml`, not `/rss.xml`

Groups the feed with what it serves and keeps the root path free for a future site-wide feed.

### D3: Pagination at 10 posts per page

Astro's `paginate()` helper handles the page math. Ten-per-page keeps the index scannable during daily Advent posting without forcing new readers through many pages for recent material.

### D4: Set `site` in `astro.config.mjs`

RSS needs an absolute origin for `<link>`, `<guid>` and future absolute URL rewriting. Setting `site: 'https://steveheyes.co.uk'` once means the feed route can read `context.site` and build absolute URLs from it.

## Risks / Trade-offs

- **Dependency count bends by one.** → Called out in the proposal; `@astrojs/rss` is Astro's own package.
- **Index pagination URL shape (`/posts/`, `/posts/2/`, …) is a commitment.** → Astro's `paginate()` already uses this shape; no custom routing required.
- **Feed is RSS 2.0 only, no Atom.** → RSS is still the dominant feed format readers subscribe to; Atom can be added later if needed.

## Migration Plan

Backwards-compatible addition. Deployment is one build:

1. Add `@astrojs/rss`.
2. Add `site` to `astro.config.mjs`.
3. Add `src/pages/posts/index.astro` (or the `[...page].astro` variant for pagination) and `src/pages/posts/rss.xml.js`.
4. Add the Posts nav link and the RSS autodiscovery `<link>` in `Base.astro`.
5. Push; GitHub Pages workflow deploys.

Rollback: revert the commit.
