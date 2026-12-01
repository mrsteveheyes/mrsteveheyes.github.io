## Context

The site is static Astro deployed to GitHub Pages. There is no `src/pages/404.*`, so `dist/404.html` is not built and unknown URLs get GitHub's generic page. Pages serves a root `404.html`, with HTTP status 404, for any unknown path on the custom domain, so the only work is building that file.

Three design directions were mocked up in `public/design-explorations/404/` (Return to sender, Wayfinder, Poster). Steve chose **Return to sender** (`1-return-to-sender/index.html`), which is the visual reference for this change.

## Goals / Non-Goals

**Goals:**
- A 404 that looks like the rest of the site, has some personality, and gets people back to content.
- The latest-posts list never needs hand-editing.
- Correct HTTP status, so there's no soft-404 SEO risk.

**Non-Goals:**
- Redirects for retired URLs, search, per-page `<title>`, or `noindex` (status 404 already keeps it out of indexes).

## Decisions

### D1. `src/pages/404.astro` using `Base` with `heading="Return to sender."` and `emoji="postbox"`
Astro builds `src/pages/404.astro` to `dist/404.html`. `Base` already gives the nav, home link, avatar, footer and RSS `<link>`, all root-absolute. Nav highlighting uses `startsWith` on the path, so on `/404/` nothing lights up, which is right. The `postbox` emoji class already exists, so no new asset.
*Alternative:* a Markdown page. Rejected because the page needs the posts collection and a script.

### D2. Postmark component styles go in `public/assets/css/5.components.css`
Move the mockup's `<style>` block (`.c-postmark*`, `.c-lost*`) into the components stylesheet, alongside the other `c-` components, using only existing variables (`--secondary` stamp, `--ink-soft`, `--ink-muted`). The stamp-in animation stays wrapped in `@media (prefers-reduced-motion: no-preference)`.
*Alternative:* a scoped `<style>` in the `.astro` file. Rejected because the site keeps all CSS in `public/assets/css/` in ITCSS order, and nothing else uses scoped styles.

### D3. Latest posts share the posts-list markup via a small `PostList` component
`src/pages/posts/[...page].astro` already renders the `c-index` rows (date, title, description). Extract that loop into `src/components/PostList.astro`, which takes an array of posts, and use it on both the posts page and the 404 (with `getCollection('posts', ({ data }) => !data.draft)`, sorted newest first, `.slice(0, 3)`). This keeps the two lists from drifting apart.
*Alternative:* copy the row markup into `404.astro`. That's simpler, but it means two copies of the same markup and date formatting to keep in sync.

### D4. Requested path filled in client-side with `textContent`
The page is a single static file, so the path the visitor tried is only known in the browser. An inline script sets the `[data-requested-path]` span to `"Addressed to " + location.pathname` using `textContent`, never `innerHTML`, so a path containing markup is shown literally. Without JavaScript, the span stays empty and the stamp still reads "404 / Address unknown", which is complete on its own.

### D5. Accessibility
The postmark is `aria-hidden="true"` because it is decorative and repeats the message. The lede paragraph ("I couldn't find the page you were looking for…") is the announced "not found" text. Body text is never italic. `--secondary` on white and `--ink-soft` on white both pass AA at these sizes; check `--secondary` text at the `2.6rem` bold code size (large-text threshold) during implementation.

## Risks / Trade-offs

- **Dev server vs production.** `astro dev` renders `404.astro` for unknown routes but with status 200 in some versions → verify the 404 status with `astro build && astro preview` (or on the deployed site), not only in dev.
- **Extracting `PostList` touches the posts page** → the spec's existing "Rendered appearance is unchanged" applies. Compare `/posts/` before and after; the rendered HTML should be identical.
- **The path can be long.** `overflow-wrap: anywhere` and `max-width: 22ch` on the addressed line keep long paths inside the stamp; check at 375px.
