# Design

## Context

The previous change, `add-link-preview-metadata`, added `image` and `imageAlt` props to `Base.astro` that default to `/assets/images/og-default.png`. Nothing sets them yet. `Post.astro` already passes the post's title, description and date. Posts come from the `posts` content collection, and `posts/[slug].astro` builds every non-draft post, plus drafts in `astro dev`. The site is fully static, built by `withastro/action` on `ubuntu-latest` with Node 24 and pnpm 10, and served by GitHub Pages. The default card is an HTML file screenshotted by a locally installed Chrome, which CI doesn't have. See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- Cards are produced inside the normal `astro build`, on CI, with no browser and nothing committed per post.
- The post card reads as the same family as the default card.
- The card design lives in one file, so later tweaks (or moving the default card onto the same pipeline) only touch that file.

**Non-Goals:**
- Pixel-for-pixel parity with the default card. "Same family" is the bar.
- Caching cards between builds. With a few dozen posts at most, rendering them all every build is cheap.
- Emoji in titles. None of the titles have any, and supporting them means loading an emoji font.

## Decisions

**1. Render with satori (layout to SVG) and @resvg/resvg-js (SVG to PNG).**
Satori lays out a small flexbox tree with real text wrapping and embedded fonts. resvg rasterises the result at an exact 1200×630. Both run in plain Node, and resvg ships prebuilt binaries for macOS arm64 and Linux x64 as optional platform packages, with no install script, so pnpm 10's script blocking doesn't affect it.
*Alternative:* headless Chrome via Puppeteer, the same approach as the default card. Rejected: it means downloading about 150 MB of browser in CI and is slow to start.
*Alternative:* `astro-og-canvas` (CanvasKit). Rejected: it has a fixed layout of title, description and logo, and no circular avatar or two-weight text.
*Alternative:* hand-written SVG passed through `sharp`. Rejected: SVG has no text wrapping, so long titles would need home-made line breaking and measuring.

**2. A static endpoint at `/og/posts/<slug>.png`.**
`src/pages/og/posts/[slug].png.ts` exports `getStaticPaths` using the same filter as `posts/[slug].astro` (drafts only in dev) and a `GET` that returns the PNG as a `Response` with `Content-Type: image/png`. Astro writes `dist/og/posts/<slug>.png` at build time.
*Alternative:* `/posts/<slug>/card.png`, next to the post. Rejected: it means a `[slug]/` folder alongside `[slug].astro` purely to own a static file. A separate `/og/` tree keeps the routes simple and makes it obvious which files are generated.

**3. The card is defined in `src/og/post-card.ts`.**
It exports `renderPostCard(title): Promise<Buffer>`. The element tree is written as plain objects (`{ type, props }`), which satori accepts directly, so neither JSX nor `satori-html` is needed. The colour values are copied from `public/assets/css/1.settings.css` into a small constant, with a comment pointing back to that file, because satori can't read CSS variables.

**4. Layout.**
From top to bottom: the three-colour strip, 14px as on the default card; the title, bold and black, on the left at up to about 960px wide; then a footer row with the avatar (96px circle with the highlight ring), "Steve Heyes" with the highlighter underline, and `steveheyes.co.uk` in the muted ink colour. The title's font size steps down with its length: 88px up to 30 characters, 72px up to 60, and 60px above that. That keeps the current titles (23–37 characters) to two or three lines, and the longest likely titles to four.
*Alternative:* the highlighter underline on the title. Rejected: satori can't repeat a background on each wrapped line (`box-decoration-break`), so it would draw one band across the whole block. The underline stays on the name instead.

**5. Fonts come from `@fontsource/atkinson-hyperlegible` as WOFF files, and the avatar is embedded.**
Satori takes TTF, OTF or WOFF but not WOFF2, so the endpoint reads the Latin 400 and 700 `.woff` files with `fs` from the package, using `import.meta.resolve` or `createRequire`, once per build. The avatar is read from `public/assets/images/avatar.png` and embedded as a base64 data URI, so rendering needs no network.
*Alternative:* committing TTF files to the repo. Rejected: a versioned package is easier to update, and the font is OFL-licensed either way.

**6. Posts pass the card to `Base`.**
`posts/[slug].astro` passes `image={`/og/posts/${post.id}.png`}`, and `Post.astro` forwards it with `imageAlt={`"${title}", a post by Steve Heyes`}`. `Base` already turns `image` into an absolute URL for the Open Graph tags, the Twitter tags and the JSON-LD, so `Base` itself doesn't change.

## Risks / Trade-offs

- [satori supports only a subset of CSS (flexbox, no grid), so layout bugs show up only in the PNG] → Every task checks the rendered PNGs by eye, including the longest title and one with punctuation.
- [A future title with an emoji or a character outside Latin would show a missing-glyph box] → Recorded as a non-goal. If it happens, add satori's `loadAdditionalAsset` with an emoji font in a later change.
- [Three new dependencies, one with native binaries] → They are build-time only, and nothing is shipped to visitors. If the resvg binary is missing on a platform, the build fails loudly rather than publishing broken cards, and the deploy job only runs after a successful build.
- [The colours are duplicated between the CSS and the card module] → A comment in each points to the other. The palette has been stable.
- [Previews already cached for posts shared yesterday keep the default card] → Refresh those in LinkedIn's Post Inspector if it matters. New shares pick up the new card.

## Migration Plan

Ship it as one deploy. To roll back, revert the commit: posts then fall back to the default card, because `Base`'s default for `image` is unchanged.
