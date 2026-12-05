# link-previews Specification

## Purpose
Makes every page served by the shared layout describe itself to link-preview services (Slack, LinkedIn, iMessage, WhatsApp, Discord, X) and search engines, so a shared link shows a titled, described, illustrated preview instead of a bare URL.

## Requirements

### Requirement: Each page has its own title
Every page served by the shared layout SHALL have a `<title>` of the form `<Page title> — Steve Heyes`. The homepage SHALL be titled `Steve Heyes`. A post's page title SHALL be its frontmatter `title`.

#### Scenario: Post title
- **WHEN** a visitor opens the post whose frontmatter title is "When do outputs matter?"
- **THEN** the browser tab reads "When do outputs matter? — Steve Heyes"

#### Scenario: Homepage title
- **WHEN** a visitor opens `/`
- **THEN** the browser tab reads "Steve Heyes"

#### Scenario: Content page title
- **WHEN** a visitor opens `/about/`
- **THEN** the browser tab reads "About — Steve Heyes"

### Requirement: Each page has a description
Every page served by the shared layout SHALL include a meta description. A post SHALL use its frontmatter `description`. The About, Now and Uses pages and the posts list SHALL each have their own description. Any other page SHALL use a site-wide default description of Steve Heyes.

#### Scenario: Post description
- **WHEN** a post's frontmatter `description` is "Outputs can help us reflect but never direct"
- **THEN** that post's meta description, `og:description` and `twitter:description` are exactly that text

#### Scenario: Fallback description
- **WHEN** a page sets no description of its own, such as the homepage
- **THEN** it carries the site-wide default description, never an empty one

### Requirement: Shared links show a rich preview
Every page served by the shared layout SHALL include Open Graph tags (`og:type`, `og:site_name`, `og:locale` of `en_GB`, `og:title`, `og:description`, `og:url`, `og:image` with width, height and alt text) and Twitter tags with card type `summary_large_image`. Every URL in these tags SHALL be absolute on `https://steveheyes.co.uk`.

#### Scenario: Sharing a post on LinkedIn
- **WHEN** a post's URL is pasted into LinkedIn's Post Inspector after deployment
- **THEN** the preview shows the post title, its description and a large preview image

#### Scenario: Absolute URLs
- **WHEN** any page's `og:url`, `og:image` or `twitter:image` is read
- **THEN** it begins with `https://steveheyes.co.uk/`

### Requirement: Pages without their own image use the default preview card
Any page that does not have its own preview card SHALL use the default preview card: a 1200×630 PNG served from `/assets/images/`, showing Steve's name, a one-line description, the site address and his avatar, in the site's colours and font. The card SHALL be reproducible from a source file kept in the repository.

#### Scenario: Default card on a post
- **WHEN** a published post is built
- **THEN** its `og:image` and `twitter:image` do not point to the default card, because the post has its own card

#### Scenario: Default card on a non-post page
- **WHEN** the About page is built
- **THEN** its `og:image` and `twitter:image` point to the default card, declared as 1200 by 630

#### Scenario: Regenerating the card
- **WHEN** the author edits the card's source file and runs the documented command
- **THEN** the PNG at the same path is replaced with the updated card, 1200×630

### Requirement: Posts are described as articles
A post page SHALL declare `og:type` as `article`, SHALL include `article:published_time` from the post's frontmatter `date` and `article:author`, and SHALL include JSON-LD of type `BlogPosting` with the post's headline, description, published date, URL, image and author. Every other page SHALL declare `og:type` as `website` and include JSON-LD of type `Person` describing Steve Heyes, with links to his GitHub, LinkedIn and Keybase profiles.

#### Scenario: Post structured data
- **WHEN** a post dated 2 December 2026 is built
- **THEN** its page has `og:type` `article`, `article:published_time` on 2026-12-02, and a `BlogPosting` JSON-LD block with the same date

#### Scenario: Non-post page
- **WHEN** the About page is built
- **THEN** it has `og:type` `website` and a `Person` JSON-LD block, and no `article:*` tags

### Requirement: Each indexable page declares its canonical URL
Every page served by the shared layout, except the 404 page, SHALL include a canonical link to its own absolute URL on `https://steveheyes.co.uk`, with a trailing slash. The 404 page SHALL include no canonical link and SHALL be marked `noindex`.

#### Scenario: Canonical on a post
- **WHEN** the post at `/posts/when-do-outputs-matter/` is built
- **THEN** its canonical link is `https://steveheyes.co.uk/posts/when-do-outputs-matter/`

#### Scenario: 404 page
- **WHEN** the 404 page is built
- **THEN** it has a `robots` `noindex` meta tag and no canonical link

### Requirement: Site icons are linked
Every page served by the shared layout SHALL link the existing favicon, the 32px and 16px PNG favicons and the Apple touch icon from `/assets/images/`, and SHALL set a `theme-color` of the site's primary colour.

#### Scenario: Saving to an iPhone home screen
- **WHEN** a visitor adds any page to their iPhone home screen
- **THEN** the site's Apple touch icon is used rather than a screenshot of the page

### Requirement: Each post has its own preview card
Every published post SHALL have a 1200×630 PNG preview card, generated when the site is built, that shows the post's title in full along with Steve's name, his avatar and the site address, in the site's colours and font. The post page's `og:image`, `twitter:image` and JSON-LD `image` SHALL point to that card by absolute URL, and its image alt text SHALL include the post title.

#### Scenario: Sharing a post
- **WHEN** the post "When do outputs matter?" is shared in Slack after deployment
- **THEN** the preview image shows "When do outputs matter?" on the branded card, not the default card

#### Scenario: New post needs no manual step
- **WHEN** the author adds a new published post and the site is rebuilt
- **THEN** that post's card exists and its page points to it, without the author creating or committing an image

#### Scenario: Long title
- **WHEN** a post's title is long enough to need several lines, such as "A Parable About High Performing Teams"
- **THEN** the whole title is shown on the card, legible at thumbnail size, with no word cut off and nothing overlapping the name, avatar or address

#### Scenario: Card URL
- **WHEN** the post at `/posts/when-do-outputs-matter/` is built
- **THEN** its card is served at `https://steveheyes.co.uk/og/posts/when-do-outputs-matter.png` and that URL returns a 1200×630 PNG

#### Scenario: Draft post
- **WHEN** a post has `draft: true` and the site is built for production
- **THEN** no card is published for it

#### Scenario: Title with punctuation
- **WHEN** a post's title contains quotes, an apostrophe, an ampersand or a question mark
- **THEN** the card shows those characters as typed, in the site's font, with no missing-glyph boxes
