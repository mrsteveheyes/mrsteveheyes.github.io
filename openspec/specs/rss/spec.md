# rss Specification

## Purpose
Lets readers subscribe to the author's posts through a standard RSS 2.0 feed, so a new post appears in their reader without them revisiting the site.

## Requirements

### Requirement: An RSS feed is served at a stable URL
The site SHALL serve an RSS 2.0 feed at `/posts/rss.xml`. The URL SHALL NOT change between builds.

#### Scenario: Fetching the feed
- **WHEN** a feed reader requests `/posts/rss.xml`
- **THEN** the server returns HTTP 200 with content type `application/xml` (or `application/rss+xml`) and a valid RSS 2.0 document

### Requirement: The feed lists every published post
The feed SHALL include one `<item>` for every non-draft post, sorted newest first by the post's `date`. Drafts SHALL NOT appear.

#### Scenario: New post appears in the feed
- **WHEN** the author publishes a new post and the site is rebuilt
- **THEN** the feed's first `<item>` is the new post

#### Scenario: Drafts stay out of the feed
- **WHEN** a post has `draft: true` and the site is rebuilt
- **THEN** the feed does not include an item for it

### Requirement: Each feed item carries title, description, link, pubDate and guid
Each `<item>` SHALL contain the post's `title` as `<title>`, the post's frontmatter `description` as `<description>` (a short one- or two-sentence summary), the absolute URL to the post as `<link>`, the post's `date` as `<pubDate>` in RFC 822 format, the same absolute URL as a stable `<guid>`, and the full rendered post body as `<content:encoded>`. Feed readers that honour `<content:encoded>` SHALL be able to show the whole post without opening the site; readers that only read `<description>` SHALL still see the frontmatter summary.

#### Scenario: Feed item fields
- **WHEN** a post titled "Why I build" dated `2026-12-03` with description "Reasons." is published
- **THEN** its `<item>` has `<title>Why I build</title>`, `<description>Reasons.</description>`, `<link>https://steveheyes.co.uk/posts/why-i-build/</link>`, a `<pubDate>` in RFC 822 form, a `<guid>` equal to the link, and a `<content:encoded>` element whose body is the post's rendered HTML (as an XML-escaped string or inside a CDATA section — feed readers decode both)

#### Scenario: Reader without content:encoded support
- **WHEN** a feed reader that only renders `<description>` fetches the feed
- **THEN** each item shows the post's short frontmatter description

#### Scenario: Reader with content:encoded support
- **WHEN** a feed reader that honours `<content:encoded>` fetches the feed
- **THEN** each item shows the full post body rendered as HTML, with the frontmatter description visible as a summary if the reader shows it separately

### Requirement: Feed metadata identifies the site and author
The feed's channel SHALL contain `<title>` ("Steve Heyes" or similar), `<link>` (the canonical site URL), `<description>` (a short one-line description) and `<language>` (`en-gb`).

#### Scenario: Channel metadata
- **WHEN** a reader inspects the feed's channel block
- **THEN** it names the site, links to the canonical URL, has a short description, and declares language `en-gb`

### Requirement: Feed URLs are absolute
Every URL in the feed — channel `<link>`, item `<link>` and item `<guid>` — SHALL be an absolute URL starting with the site's canonical origin, so feed readers can follow them regardless of context.

#### Scenario: Readable in any client
- **WHEN** a feed reader renders an item
- **THEN** clicking the link opens the post at its full `https://…` URL, without relative-URL resolution

### Requirement: An empty feed is still valid
The feed SHALL build and validate when there are no published posts, with the channel metadata present and no `<item>` elements.

#### Scenario: Pre-first-post
- **WHEN** the posts folder has no non-draft posts and the site is built
- **THEN** `/posts/rss.xml` is served with a valid RSS document and no items

### Requirement: Rendered content is sanitised HTML
The `<content:encoded>` body SHALL be the post's Markdown rendered to HTML and then passed through a sanitiser that removes scripts, inline event handlers, and any element or attribute not on an allow-list. The allow-list SHALL include the inline-formatting tags the posts collection uses today (including `sup`). No post SHALL emit `<script>`, `<iframe>`, or inline `on*=` handlers into the feed.

#### Scenario: Script tags are stripped
- **WHEN** a post's Markdown contains `<script>alert(1)</script>`
- **THEN** the feed's `<content:encoded>` for that post contains no `<script>` tag

#### Scenario: Allowed inline tags survive
- **WHEN** a post uses `<sup>TM</sup>` in its body
- **THEN** the feed's `<content:encoded>` for that post contains `<sup>TM</sup>`

### Requirement: URLs inside content are absolute
Every `src` and `href` attribute inside `<content:encoded>` SHALL be an absolute URL starting with the site's canonical origin. A relative link such as `/posts/other/` in the post body SHALL be rewritten to `https://steveheyes.co.uk/posts/other/` before the content is written to the feed.

#### Scenario: Relative post link rewritten
- **WHEN** a post's body contains `[the other one](/posts/other/)` and the site is built
- **THEN** the feed's `<content:encoded>` for that post contains `href="https://steveheyes.co.uk/posts/other/"`

#### Scenario: Absolute URL left alone
- **WHEN** a post's body contains `[Astro](https://astro.build/)` and the site is built
- **THEN** the feed's `<content:encoded>` for that post contains `href="https://astro.build/"` unchanged
