# Tasks

## 1. Dependencies

- [x] 1.1 Add `markdown-it` and `sanitize-html` to `package.json` dependencies and verify `pnpm install` succeeds with the pnpm version pinned in `package.json`

## 2. Feed route

- [x] 2.1 In `src/pages/posts/rss.xml.js`, read each non-draft post's raw Markdown body from its content collection entry and verify the build surfaces the body string for every post (e.g. a temporary `console.log` or an assertion on length > 0 during build)
- [x] 2.2 Render each post's Markdown body to HTML with `markdown-it` configured `html: true` and verify a post containing `<sup>TM</sup>` round-trips through rendering with the `<sup>` tag intact
- [x] 2.3 Pass the rendered HTML through `sanitize-html` with defaults plus `sup` added to `allowedTags`, and verify that a post body containing `<script>alert(1)</script>` emits no `<script>` tag after sanitisation (temporary unit check or assertion during build)
- [x] 2.4 Add a small helper that rewrites `href="/..."` and `src="/..."` in the sanitised HTML to `href="https://steveheyes.co.uk/..."` and `src="https://steveheyes.co.uk/..."`, using the origin from `context.site`; verify with a post body containing `[other](/posts/other/)` that the output contains `href="https://steveheyes.co.uk/posts/other/"` and a body containing `[Astro](https://astro.build/)` is left unchanged
- [x] 2.5 Make the feed route throw a clear build-time error if `context.site` is missing or has no origin, and verify by temporarily removing `site` from `astro.config.mjs` that `pnpm build` fails with that error; restore `site` after verifying
- [x] 2.6 Pass the finished string as each RSS item's `content` field (keeping `title`, `description`, `pubDate`, `link` unchanged) and verify `pnpm build` produces `dist/posts/rss.xml` whose items each contain a `<content:encoded>` element carrying the rendered HTML (XML-escaped or in CDATA), a `<description>` matching the post's frontmatter, and absolute URLs in both `<link>` and in every `href`/`src` inside `<content:encoded>`

## 3. End-to-end check

- [x] 3.1 Run `pnpm build` and open `dist/posts/rss.xml` in a feed-reading tool (or paste it into a validator such as validator.w3.org/feed) and verify: the document validates as RSS 2.0, each non-draft post has exactly one item, each item's `<description>` is the frontmatter summary, each item's `<content:encoded>` contains the full rendered body (XML-escaped or in CDATA), and every URL in the feed is absolute

## Workflow follow-up

- This change should land after `2026-11-17-add-posts-list-nav-and-rss` has been archived, so that the `rss` capability exists in `openspec/specs/rss/spec.md` for the MODIFIED delta to apply against.
- Archive this change after the end-to-end check passes and the feed is deployed via the GitHub Pages workflow.
