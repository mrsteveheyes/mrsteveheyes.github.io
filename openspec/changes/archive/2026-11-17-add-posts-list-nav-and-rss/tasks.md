# Tasks

## 1. Dependencies and config

- [x] 1.1 Add `@astrojs/rss` to `package.json` and verify `pnpm install` succeeds
- [x] 1.2 Set `site: 'https://steveheyes.co.uk'` in `astro.config.mjs` and verify it is readable as `context.site` from a route

## 2. Posts index

- [x] 2.1 Add `src/pages/posts/[...page].astro` that paginates non-draft posts at 10 per page, newest-first, showing each post's date, title (linked to `/posts/<slug>/`) and description; verify `/posts/`, `/posts/2/` etc. render with the expected entries
- [x] 2.2 Add shared chrome (site nav, avatar, footer) to the index page via `Base.astro` and verify by viewing `/posts/`

## 3. Nav and autodiscovery

- [x] 3.1 Add a **Posts** nav link to `Base.astro` pointing at `/posts/` with the `thinking` emoji class, placed last in the nav; verify by viewing any content page
- [x] 3.2 Add `<link rel="alternate" type="application/rss+xml" title="…" href="/posts/rss.xml">` to `Base.astro`'s `<head>`; verify by inspecting the rendered HTML

## 4. RSS feed

- [x] 4.1 Add `src/pages/posts/rss.xml.js` using `@astrojs/rss` that emits channel title, description, link, language `en-gb`, and one `<item>` per non-draft post (title, description, link, pubDate, guid), newest-first; verify `pnpm build` produces `dist/posts/rss.xml` with the expected items and absolute URLs
- [x] 4.2 Confirm an empty posts folder (or all-drafts) still produces a valid feed with channel metadata and no `<item>` elements

## Workflow follow-up

- Archive this change before archiving `2026-11-30-rss-full-content`, so that change's MODIFIED delta applies cleanly against the `rss` capability this one creates.
