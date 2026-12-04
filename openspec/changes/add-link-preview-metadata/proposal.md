# Proposal

## Why

A link to the site shared in Slack, LinkedIn, iMessage, WhatsApp or Discord shows up as a bare URL or a guessed preview. Every page has the same `<title>SteveHeyes.co.uk</title>`, there is no description, and there are no Open Graph or Twitter tags or preview image. Posts are now going out daily during Advent of Writing and are mostly found through shared links, so for many readers that preview is the first thing they see.

## What Changes

- The shared `Base` layout outputs the link-preview metadata, filled in by each page:
  - a page title in the form `<Page> — Steve Heyes`, or `Steve Heyes` on the homepage
  - a meta description, a canonical URL, and Open Graph and Twitter `summary_large_image` tags, all with absolute URLs
  - for posts: `og:type=article`, the published date, the author, and JSON-LD `BlogPosting`; other pages get JSON-LD `Person`
- Posts take their preview title and description from the frontmatter they already have. The About, Now and Uses pages and the posts list get a `title` and `description` of their own. The homepage and the 404 page fall back to a site-wide default description.
- A single branded default preview card (1200×630) is added under `/assets/images/` and used by every page. It is kept in the repo as an HTML source file plus the command that regenerates it.
- The 32px and 16px favicons and the Apple touch icon, which are in `/assets/images/` but not linked from any page, are now linked, along with a `theme-color`.
- The 404 page outputs no canonical link and is marked `noindex`.

## Out of scope

- Generating a separate preview card for each post (a later change). The layout takes an `image` prop so that change only needs to supply one.
- A per-post `image` frontmatter field.
- A web app manifest and the Android icons.
- Changes to the RSS feed.

## Capabilities

### New Capabilities

- `link-previews`: the metadata every page served by the shared layout exposes so that link-preview services and search engines can show a titled, described, illustrated preview: titles, descriptions, canonical URLs, Open Graph and Twitter tags, structured data, and the default preview card.

### Modified Capabilities

- `site-pages`: "Rendered appearance is unchanged" currently requires the page title to stay as it was before the Astro migration. That requirement is relaxed so each page now has its own title, while everything the visitor sees in the page itself stays unchanged.

## Impact

- `src/layouts/Base.astro`: new props (`title`, `description`, `image`, `imageAlt`, `type`, `publishedTime`, `noindex`) and the `<head>` tags.
- `src/layouts/Post.astro` and `src/pages/posts/[slug].astro` pass each post's title, description and date.
- `src/pages/posts/[...page].astro` and `src/pages/404.astro` pass a title (and `noindex` for the 404).
- `src/pages/about.md`, `now.md` and `uses.md` get `title` and `description` frontmatter.
- New files: `public/assets/images/og-default.png` and its source, `scripts/og-default-card.html`.
- No new dependencies and no change to the deploy workflow. Regenerating the card uses a locally installed Chrome; the build does not.
