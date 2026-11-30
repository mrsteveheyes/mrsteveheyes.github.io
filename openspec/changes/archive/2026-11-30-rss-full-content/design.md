# Design

## Context

Today's `src/pages/posts/rss.xml.js` is 20 lines. It imports `@astrojs/rss`, pulls non-draft posts out of the content collection, sorts by date, and maps each to `{ title, description, pubDate, link }`. The post body is never rendered — the feed only sees frontmatter. Posts live in `src/content/posts/*.md`, loaded by Astro's `glob` loader with a Zod schema covering `title`, `description`, `date`, `draft`. The canonical site URL is `https://steveheyes.co.uk`, already set in `astro.config.mjs` and available inside the feed route as `context.site`.

The existing posts already use a touch of raw HTML (`<sup>TM</sup>` in `my-space.md`) and Markdown with a mix of relative and absolute links. There is no inline JavaScript, no embedded images, no HTML-attribute styling. Every post ships through a static build to GitHub Pages — there is no server to do content transformation at request time.

See proposal.md for motivation.

## Goals / Non-Goals

**Goals:**
- Produce a valid RSS 2.0 feed whose `<item>`s carry a `<content:encoded>` with the full post body as sanitised HTML.
- Keep the existing summary in `<description>` unchanged, so legacy readers aren't affected.
- Rewrite every relative `href` and `src` inside the content to an absolute URL anchored on `context.site`.
- Keep the route small, synchronous and dependency-light enough that a future author can read it top to bottom in a minute.

**Non-Goals:**
- A separate full-content feed URL. One feed, hybrid.
- Running the same Markdown pipeline Astro uses for the site pages. The feed can render Markdown independently; posts don't use MDX or Astro components.
- Image optimisation, lazy loading or CDN rewriting in the feed. `<img src="...">` with an absolute URL is enough.
- Supporting arbitrary HTML in posts beyond the current `sup` allow-list. Any new raw tag the author uses in the future is out of scope until it's actually needed.

## Decisions

### D1: Keep `description`, add `content:encoded`, don't replace

The alternative is to drop the summary and ship only full content, which is what Hugo's PaperMod theme does. Keeping both is the W3C-recommended ordering (`<description>` first, then `<content:encoded>`), and it's what WordPress on default, Ghost and Substack emit. Feed readers that only know `<description>` (older, lightweight, email-to-RSS bridges) still show the short summary; readers that honour `<content:encoded>` (NetNewsWire, Feedly, Reeder) show the full post. Zero cost to carry both.

### D2: Render with `markdown-it`, sanitise with `sanitize-html`

Astro's own RSS docs name exactly these two. Alternatives considered:

- **Astro's own renderer via `render()` on each collection entry.** Possible, but it produces an Astro-components AST intended for the page pipeline, not a raw HTML string. Pulling HTML out of it means rendering the post as a page and capturing the output — more machinery than the feed route warrants.
- **`remark` / `unified`.** The ecosystem Astro uses internally. Fine, but `markdown-it` is one package, synchronous, and matches the Astro docs recipe verbatim.
- **No sanitiser.** Since all posts are authored by one person out of this repo, the threat model is thin. But sanitisation is cheap, documented practice, and catches accidents (a pasted `<iframe>` from somewhere else) before they reach subscribers' readers.

Configure `markdown-it` with `html: true` so the existing `<sup>TM</sup>` passes through to the sanitiser. Configure `sanitize-html` with its defaults plus `sup` added to `allowedTags`. Everything the sanitiser strips is logged by the sanitiser itself — no build-time warnings wiring needed in this iteration.

### D3: Rewrite relative URLs with a small regex helper

The posts today have relative links shaped exactly like `/posts/other/` and `/uses/` — path-only, no query, no fragment that matters. A ~5-line helper that replaces ` href="/…"` and ` src="/…"` with ` href="https://steveheyes.co.uk/…"` and ` src="https://steveheyes.co.uk/…"` is enough. Not `cheerio`, not `jsdom`, not a full HTML parse.

If a future post uses an HTML snippet where an attribute isn't quoted, or uses a `srcset`, the helper will miss it. That's an accepted limitation for now: the migration-era aesthetic is to add parsers only when the content warrants one.

The base URL for rewriting comes from `context.site.origin` inside the route (Astro exposes `context.site` as a `URL`). If `context.site` is ever missing, the route should throw at build time rather than silently emit relative URLs — a feed with relative URLs is a broken feed.

### D4: Build each item's `content` by rendering, sanitising, then rewriting in that order

Order matters:
1. Render Markdown to HTML (so raw HTML and generated HTML both pass through).
2. Sanitise (so any script injected via Markdown HTML is gone before we touch URLs).
3. Rewrite URLs (sanitiser's URL-filtering options are about *which* protocols are allowed, not about absolutising — easier to do it ourselves after).

### D5: `@astrojs/rss`'s `content` field maps to `<content:encoded>`

The library already supports a per-item `content` string and wraps it in a CDATA `<content:encoded>` with the right namespace on the channel. Nothing to configure beyond passing the string.

## Risks / Trade-offs

- **Sanitiser strips a tag the author relies on.** → Allow-list is explicit in the route; adding a tag is a one-line change. Documented in the route file as a comment.
- **Markdown-it and Astro's own renderer diverge on edge cases** (nested lists, task lists, autolinking). → The feed is a subscriber's view; perfect fidelity with the page isn't required. If a specific divergence ever matters, we can align by configuring `markdown-it` plugins.
- **Feed file size grows noticeably.** → Posts are short by design (Advent-of-writing commitment is 100 words/day). Even a year of daily posts stays well under 1MB — fine for `rss.xml` delivery. If the feed becomes large enough that readers struggle, cap items at the 30 most recent in a later change.
- **Relative-URL regex misses an edge case.** → Accepted limitation. The build doesn't validate that content URLs are absolute today; if we want that guarantee, a follow-up can parse the generated feed and assert.
- **Two new dependencies in a site that prides itself on one.** → Called out plainly in the proposal. Both are small, both are the Astro-docs-recommended choice, both are maintained.

## Migration Plan

This is a backwards-compatible addition to an existing feed. Deployment is one build:

1. Add `markdown-it` and `sanitize-html` to `package.json`.
2. Rewrite `src/pages/posts/rss.xml.js` to render + sanitise + rewrite + include `content`.
3. Push to `main`; the GitHub Pages workflow builds and deploys.

Rollback: revert the commit. The previous summary-only feed comes back on the next build. No data to migrate, no stored state anywhere.

## Open Questions

None blocking. The relative-URL rewrite scope (D3) and the `sup`-only allow-list (D2) are both easy to revisit later without reshaping the specs or the tasks.
