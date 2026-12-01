## 1. Shared post list

- [x] 1.1 Extract the `c-index` list loop from `src/pages/posts/[...page].astro` into `src/components/PostList.astro`, taking a `posts` array prop
- [x] 1.2 Use `PostList` in `src/pages/posts/[...page].astro` and confirm the built `/posts/` HTML is unchanged

## 2. Styles

- [x] 2.1 Move the `.c-postmark*` and `.c-lost*` rules from `public/design-explorations/404/1-return-to-sender/index.html` into `public/assets/css/5.components.css`, keeping the stamp animation inside `@media (prefers-reduced-motion: no-preference)`

## 3. 404 page

- [x] 3.1 Create `src/pages/404.astro` with `Base` (`heading="Return to sender."`, `emoji="postbox"`), the `aria-hidden` postmark, the lede, and root-absolute Home / All posts / About links
- [x] 3.2 Load published posts (drafts excluded), sort newest first, and render the first three under a "Latest posts" heading with `PostList`
- [x] 3.3 Add the inline script that fills `[data-requested-path]` using `textContent` only

## 4. Verify

- [x] 4.1 `pnpm build` produces `dist/404.html`; the page is not in the nav or `posts/rss.xml`
- [x] 4.2 With `pnpm preview`, request `/posts/no-such-post/extra/` and confirm HTTP 404, full styling, avatar and emoji at that depth
- [x] 4.3 Request a path containing `<script>alert(1)</script>` and confirm it shows as literal text
- [x] 4.4 Check with JavaScript disabled, with reduced motion, and at 375px and desktop widths (long path wraps inside the stamp)
- [x] 4.5 Confirm a draft post never appears in the 404 list
