# Design

## Context

Every page except `/beep/` and `/exercise/` renders through `src/layouts/Base.astro`, which owns the whole `<head>`. It reads its props from `Astro.props.frontmatter` for Markdown pages (Home, About, Now, Uses) and from `Astro.props` for Astro pages (`Post.astro`, the posts list, the 404 page). `astro.config.mjs` already sets `site: 'https://steveheyes.co.uk'`, so absolute URLs can be built from `Astro.site`. Posts already have a required `description` in their frontmatter schema. The site is static, built on GitHub Actions and served by GitHub Pages, so nothing can be generated when a page is requested. See proposal.md for why.

## Goals / Non-Goals

**Goals:**
- Keep all head metadata in one place (`Base.astro`), so later changes, such as per-post preview cards, change one file plus whatever supplies the new value.
- No new runtime or build dependencies.
- Each page's only job is to supply a title and description; everything else falls back to sensible defaults.

**Non-Goals:**
- Changing the posts frontmatter schema.
- Tags for preview services that only need the standard Open Graph and Twitter tags (Facebook app IDs, `twitter:site` handles).

## Decisions

**1. `Base.astro` takes metadata props, each with a default.**
New props: `title`, `description`, `image`, `imageAlt`, `type` (`website` | `article`), `publishedTime`, `noindex`. Markdown pages set them in frontmatter, next to `heading` and `emoji`, and Astro pages pass them directly, which is the same split `heading` and `emoji` already use. The defaults are: no title, which gives just `Steve Heyes`; the site-wide description; the default card; `website`; and indexable.
*Alternative:* a separate `<SEO>` component that each layout includes. Rejected because `Base` is already the only layout that outputs a `<head>`, so a component would only move the same code into another file.
*Alternative:* an integration such as `astro-seo`. Rejected because it adds a dependency for about 30 lines of markup.

**2. `title` is separate from `heading`.**
The visible headings are written for the page ("About me.", "Posts.") and the post page's heading is "Posts." rather than the post's name, so neither works as a share title. A separate `title` keeps the page's look unchanged.

**3. The posts list is titled `Posts`, and later pages `Posts — page N`.**
Each paginated page then has a distinct title, while they share one description.

**4. Structured data is a single JSON-LD block chosen by `type`.**
`article` outputs `BlogPosting`, with the author nested as a `Person`. Everything else outputs `Person`. It is written with `set:html={JSON.stringify(...)}` so the values are escaped as JSON; none of them come from visitor input.

**5. The default card is an HTML file rendered to a PNG by headless Chrome, and the PNG is committed.**
`scripts/og-default-card.html` uses the site's CSS colour values and Atkinson Hyperlegible from Bunny Fonts, and its header comment holds the one-line Chrome command that writes `public/assets/images/og-default.png`. The PNG is committed so CI never needs a browser.
*Alternative:* render it at build time with satori and resvg. Deferred to the per-post card change, where generating images at build time pays off. For one image that rarely changes, it would be two dependencies with nothing gained.
*Alternative:* use `avatar.png` as the image. Rejected because at 247×247 it's below the minimum for a large preview, so services would show a small thumbnail or crop it badly.

**6. The 404 page gets `noindex` and no canonical link.**
GitHub Pages already returns status 404, so this is a second signal, but it's free and it stops the page claiming `/404/` as its canonical URL. This reverses the "no `noindex`" note in the earlier 404 change, which said the tag wasn't needed but had no reason against it.

**7. Dates are emitted as UTC midnight ISO strings.**
Post dates are parsed as UTC midnight (see `Post.astro`), so `article:published_time` is `YYYY-MM-DDT00:00:00.000Z`, which keeps the calendar day the author wrote.

## Risks / Trade-offs

- [Preview services cache previews: links already shared on LinkedIn or Slack keep showing the old version] → After deploying, refresh a couple of key URLs in LinkedIn's Post Inspector. Slack updates on its own over time.
- [The card's tagline and the page descriptions are new copy, written by Claude] → Steve reviews them before merging. All of them are plain text in two or three files.
- [The avatar is upscaled from 247px to 300px on the card, so it looks slightly soft] → Acceptable for now. A larger photo can be swapped in later by regenerating the card.
- [Rendering the card needs Google Chrome installed in its usual place on macOS] → Only needed when the card changes, and the command is documented next to the source.
- [Pages that only set `heading` get no title of their own] → The homepage is meant to work that way. Any new page that forgets a `title` is titled "Steve Heyes", which is clean rather than broken.

## Migration Plan

Ship it as one deploy, with no data migration. To roll back, revert the commit. Previews already cached by external services fix themselves as their caches expire.
