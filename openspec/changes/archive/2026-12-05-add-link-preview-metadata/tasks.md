# Tasks

## 1. Default preview card

- [x] 1.1 Create `scripts/og-default-card.html` (1200×630) using the site's colour values and Atkinson Hyperlegible: name with the highlighter underline, a one-line description, `steveheyes.co.uk`, the avatar, and the three-colour top strip. Put the regenerate command in its header comment. Verify: opening the file in a browser at 1200×630 shows the full card with nothing clipped
- [x] 1.2 Run the documented headless Chrome command to write `public/assets/images/og-default.png`. Verify: `file` reports `PNG image data, 1200 x 630`, and viewing it shows the site font (not a fallback) and the avatar
- [x] 1.3 Steve reviews the tagline on the card and approves it or supplies new wording; regenerate the PNG if it changes

## 2. Shared head in `Base.astro`

- [x] 2.1 Add the `title`, `description`, `image`, `imageAlt`, `type`, `publishedTime` and `noindex` props with the defaults from design.md, read from frontmatter or props like `heading` and `emoji`. Verify: `pnpm build` succeeds and Home's `<title>` is `Steve Heyes`
- [x] 2.2 Output `<title>`, the meta description, author, and either a canonical link or `robots noindex`. Verify: built `dist/about/index.html` has canonical `https://steveheyes.co.uk/about/`
- [x] 2.3 Output the Open Graph tags (type, site_name, locale, title, description, url, image with width, height and alt, plus `article:*` when `type` is `article`) and the Twitter `summary_large_image` tags, all with absolute URLs. Verify: `grep 'og:\|twitter:'` on a built page shows every tag in the link-previews spec, each starting with `https://steveheyes.co.uk/`
- [x] 2.4 Output the JSON-LD block (`BlogPosting` for articles, `Person` otherwise). Verify: paste a built post's block into validator.schema.org and get no errors
- [x] 2.5 Link the 32px and 16px PNG favicons and the Apple touch icon, and set `theme-color` to `#02a9d0`. Verify: those links appear in built HTML and each file path exists under `public/`

## 3. Pages supply their metadata

- [x] 3.1 `Post.astro` takes `description` and passes `title`, `description`, `type="article"` and `publishedTime={date}` to `Base`, and `posts/[slug].astro` passes `post.data.description`. Verify: built `/posts/when-do-outputs-matter/` has the post's title, description, `og:type` `article` and `article:published_time` `2026-12-02T00:00:00.000Z`
- [x] 3.2 Give the posts list `title` `Posts` (and `Posts — page N` for later pages) and a description. Verify: built `/posts/` title is `Posts — Steve Heyes`
- [x] 3.3 Add `title` and `description` frontmatter to `about.md`, `now.md` and `uses.md`. Verify: each built page has its own title and description
- [x] 3.4 Pass `title="Page not found"` and `noindex` from `404.astro`. Verify: `dist/404.html` has `robots noindex` and no canonical link
- [x] 3.5 Steve reviews the new descriptions for About, Now, Uses, the posts list and the site-wide default

## 4. Integration checks

- [x] 4.1 With `pnpm dev`, open Home, About, a post, `/posts/` and a 404 URL and confirm the pages look exactly as before, apart from the tab titles (site-pages "Rendered appearance is unchanged")
- [x] 4.2 Confirm `/beep/` and `/exercise/` are unchanged (no new head tags), since they don't use `Base`
- [x] 4.3 Confirm a draft post's page in `pnpm dev` also gets its metadata, and that `pnpm build` still leaves drafts out

## Workflow follow-up

- After deploying, paste a post URL and the homepage into LinkedIn's Post Inspector and opengraph.xyz and check that the title, description and card show.
- Archive the change once it's verified in production.
- Next change: generate a preview card for each post at build time, supplied through the `image` prop.
