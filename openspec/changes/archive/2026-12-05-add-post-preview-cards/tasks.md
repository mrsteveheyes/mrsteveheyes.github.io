# Tasks

## 1. Dependencies

- [x] 1.1 Add `satori`, `@resvg/resvg-js` and `@fontsource/atkinson-hyperlegible` with `pnpm add`. Verify: `pnpm install --frozen-lockfile` succeeds with no blocked build-script warning for these packages, and `pnpm build` still passes

## 2. Card renderer

- [x] 2.1 Create `src/og/post-card.ts` exporting `renderPostCard(title)`, with the colour constants (commented back to `1.settings.css`), the Latin 400 and 700 WOFF fonts read from the fontsource package, and the avatar embedded as a data URI. Verify: a throwaway Node script calling it for "When do outputs matter?" writes a 1200×630 PNG
- [x] 2.2 Build the layout from design.md: colour strip, title with font size stepping down by length, and a footer with the avatar ring, the name with the highlighter underline, and the site address. Verify: render cards for the shortest current title, the longest ("A Parable About High Performing Teams") and a made-up 90-character title with `"quotes" & apostrophes' ?`, and view each PNG to confirm the whole title shows in Atkinson Hyperlegible with no clipping, overlap or missing glyphs
- [x] 2.3 Steve reviews the rendered sample cards and approves the design or asks for changes

## 3. Build endpoint and wiring

- [x] 3.1 Add `src/pages/og/posts/[slug].png.ts` with `getStaticPaths` using the same draft filter as `posts/[slug].astro`, and a `GET` that returns the PNG with `Content-Type: image/png`. Verify: `pnpm build` writes `dist/og/posts/<slug>.png` for every published post and none for drafts, and `file` reports each one as `PNG image data, 1200 x 630`
- [x] 3.2 Pass `image` from `posts/[slug].astro` through `Post.astro`, with `imageAlt` containing the post title. Verify: built `dist/posts/when-do-outputs-matter/index.html` has `og:image`, `twitter:image` and JSON-LD `image` all equal to `https://steveheyes.co.uk/og/posts/when-do-outputs-matter.png`, and the alt text includes the title
- [x] 3.3 Check that non-post pages are unchanged. Verify: built Home, About, Now, Uses, `/posts/` and `404.html` still point `og:image` at `/assets/images/og-default.png`

## 4. Integration checks

- [x] 4.1 In `pnpm dev`, open `/og/posts/when-do-outputs-matter.png` and a temporary draft post's card URL. Verify: both render, and the temporary draft is deleted afterwards and has no card in `pnpm build`
- [x] 4.2 Measure build time before and after. Verify: the increase is roughly tens of milliseconds per post, and no more than a couple of seconds in total

## Workflow follow-up

- After deploying, check that `https://steveheyes.co.uk/og/posts/when-do-outputs-matter.png` returns the PNG, then paste a post URL into LinkedIn's Post Inspector or opengraph.xyz to confirm the post card shows.
- Archive the change once it's verified in production.
