## Why

The site has no `404.html`, so any mistyped or dead link (an old post slug, a link shared with a typo) lands on GitHub Pages' generic grey 404, outside the site's look, with no way back in. Now that Posts and the RSS feed are pulling in new readers during Advent of Writing, a broken link is more likely to be someone's first impression.

## What Changes

- Add a custom 404 page at `src/pages/404.astro`, built to `dist/404.html`, which GitHub Pages already serves for every unknown path with an HTTP 404 status. No deploy workflow change.
- Reuse the shared `Base` layout so the 404 carries the same nav, name link, avatar, footer and RSS autodiscovery as every other page.
- Give the page a short message in Steve's own voice and clear routes back in: at minimum Home and Posts, plus the latest posts read from the posts collection (so it never goes stale).
- All links and assets on the page are root-absolute, because the page is served at arbitrary depths (e.g. `/posts/old/thing`).
- Any new visual styles use the existing CSS custom properties and stylesheets in `public/assets/css/`.
- The 404 page is not added to the nav or the RSS feed.

## Out of scope

- Redirects for specific old URLs (a redirect map is a separate change if needed).
- Per-page `<title>` support or a `noindex` meta tag in `Base` — Pages already returns status 404, so search engines will not index it.
- Search on the 404 page.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `site-pages`: add a requirement that unknown URLs show a custom 404 page using the shared layout, with root-absolute links back to Home and Posts and a list of recent posts.

## Impact

- New file: `src/pages/404.astro`.
- Possibly a small addition to `public/assets/css/5.components.css` for the page's component styles, and possibly a new `.u-emoji--*` rule plus image if the chosen design needs a new emoji.
- No new dependencies, no change to `Base.astro`, the deploy workflow, or the RSS feed.
