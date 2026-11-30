# Proposal

## Why

The RSS feed at `/posts/rss.xml` currently carries only the post title and the one-sentence `description` from frontmatter. A reader subscribing in NetNewsWire, Feedly or Reeder sees two lines and has to click through to actually read the post. That's the modern outlier, not the norm: WordPress (on its default), Ghost, Substack (for free posts), Jekyll's feed plugin, Eleventy's sample feed, Hashnode and Dev.to all ship the full post body. Hugo's summary-only default and Medium's silent truncation are the two platforms readers complain about most. Astro's own RSS docs recommend emitting full content.

The site is about to start publishing daily through December 2026 as part of the author's Advent-of-writing commitment. That's the moment to make the feed read like a feed people actually subscribe to — the post *in* the reader, not a nudge to the site.

## What Changes

- Each `<item>` in `/posts/rss.xml` gains a `<content:encoded>` element containing the full post body, rendered from Markdown to sanitised HTML with every relative URL rewritten to an absolute one.
- The existing `<description>` stays as the short frontmatter summary — the hybrid pattern Ghost and WordPress-on-Full emit, and what the W3C feed validator recommends. Readers that honour `<content:encoded>` show the full post; older readers still see the summary.
- Add two dependencies: `markdown-it` (to render each post's Markdown body to HTML) and `sanitize-html` (to strip anything a feed reader shouldn't execute, following the `@astrojs/rss` documented recipe).
- No change to the feed URL, the channel metadata, the post pages, the author workflow, or the frontmatter schema.

Out of scope, and worth stating:

- **No feed truncation knob.** It's full content or nothing — no per-post opt-out, no "read more" cut-off.
- **No images in content.** Posts don't use embedded images today; any that arrive will pass through as `<img>` tags with absolute `src`, but no image-specific handling (captions, lazy loading, resizing) is added.
- **No separate full-content feed URL.** One feed, hybrid. No `/posts/rss-full.xml`.
- **No Atom alternative.** Still RSS 2.0.

## Capabilities

### Modified Capabilities

- `rss`: The item-fields requirement changes from "title, description, link, pubDate, guid" to also include `<content:encoded>` with the full rendered post body. A new requirement covers HTML sanitisation and absolute URL rewriting inside that content.

## Impact

- **Repository layout**: `src/pages/posts/rss.xml.js` grows from ~20 lines to render each post's body and build the content string. No new files.
- **Dependencies**: adds `markdown-it` and `sanitize-html`. The migration proposal's "one dependency" aesthetic has already bent once (for `@astrojs/rss`); this bends it by two more and the reason is the same — these are the tools Astro's RSS docs name, and hand-rolling either is more code for the same result.
- **Build**: Markdown rendering happens at build time for every non-draft post. For a site with tens of posts this is negligible; the full-content feed does mean a larger `rss.xml` on disk and over the wire.
- **Published URLs**: unchanged.
- **CI/CD**: no change.
- **Relationship to the pending change `2026-11-17-add-posts-list-nav-and-rss`**: that change introduces the `rss` capability and the summary-only feed; this change modifies that capability to add full content. The two should land in order (summary feed first, full-content on top), but the deltas stack cleanly: the pending change's RSS spec requires title/description/link/pubDate/guid per item, and this change adds `content:encoded` to that list.

## Open Questions

Decisions made with reasoning rather than asked up front, so they can be redirected:

1. **Hybrid (description + content:encoded) over full-replace.** Pure full-content feeds (replace the summary with the body) are also common. The hybrid keeps the summary as a genuine summary and lets feed readers choose — which is what the W3C validator and mainstream platforms recommend. Easy to flip to full-replace later by dropping the `description` field in the item map.
2. **`markdown-it` over `remark` / Astro's own renderer.** `@astrojs/rss`'s documented recipe uses `markdown-it` because it runs synchronously in a module, outside Astro's content pipeline, and the feed route doesn't need Astro's MDX or component support. Using Astro's own renderer would require rendering each post as a page and extracting its HTML, which is more plumbing.
3. **`sanitize-html` defaults plus `<sup>`.** The posts collection already uses raw HTML (`<sup>TM</sup>` in `my-space.md`). The sanitiser's defaults keep most inline formatting; `<sup>` needs an explicit allow. Any new tag the author uses in a post that the sanitiser strips will appear as bare text in the feed — a build-time warning, not a hard failure, would catch this, but the first iteration just allows the `sup` tag and leaves the rest to the defaults.
4. **Rewrite relative URLs with a small helper, not an existing library.** `@astrojs/rss` doesn't rewrite URLs inside `content`; the Astro docs point at either a hand-rolled regex or a full HTML parse. A short helper that matches `src="/..."` and `href="/..."` is enough for this site's Markdown (no inline HTML with attributes elsewhere today). If a post later uses something that needs real parsing, swap in `cheerio` or similar.
