# site-pages Specification

## Purpose

Defines the site's content pages and standalone tool pages: what is served, at which URLs, and how content is authored, so the site looks and behaves the same while content lives in Markdown files.

## Requirements

### Requirement: Content pages are authored in Markdown
The Home, About, Now and Uses pages SHALL be authored as Markdown files in the repository. No CMS, database or runtime server SHALL be required to author or serve them.

#### Scenario: Editing a page
- **WHEN** the author changes the text of the Now page's Markdown file and the site is rebuilt
- **THEN** the published Now page shows the new text, and no other system needs updating

### Requirement: Content pages keep their URLs
The site SHALL serve Home at `/`, About at `/about/`, Now at `/now/` and Uses at `/uses/`.

#### Scenario: Existing link still works
- **WHEN** a visitor requests `/now/`
- **THEN** the Now page is returned with HTTP 200

### Requirement: Content pages share one layout
Every content page SHALL render the same site chrome: the About, Now, Uses and Posts nav links, the "Steve Heyes" home link, a page heading with its emoji, the avatar image, and the footer with the Keybase, Github and LinkedIn links. The chrome SHALL be defined in one place.

#### Scenario: Changing the footer
- **WHEN** the author changes a footer link in the shared layout and the site is rebuilt
- **THEN** that change appears on Home, About, Now, Uses and every post page

#### Scenario: Page-specific heading
- **WHEN** a visitor opens the About page
- **THEN** the page heading reads "About me." with the man emoji, while the nav, avatar and footer match the other pages

#### Scenario: Posts nav link
- **WHEN** a visitor views any content page
- **THEN** the nav shows About, Now, Uses and Posts, and Posts links to `/posts/`

### Requirement: Rendered appearance is unchanged
The rendered content pages SHALL look the same as before the migration: the same stylesheets, fonts, favicon, images, text and emoji headings. Each page's `<title>` SHALL follow the link-previews capability rather than the single site-wide title used before the migration.

#### Scenario: Side-by-side comparison
- **WHEN** each content page is viewed before and after the migration at mobile and desktop widths
- **THEN** there is no visible difference in layout, typography, colours, images or text

#### Scenario: Page titles differ per page
- **WHEN** the About page and the Now page are opened in two browser tabs
- **THEN** the tabs show different titles, "About — Steve Heyes" and "Now — Steve Heyes", while the pages themselves look as they did before

### Requirement: Static assets keep their paths
Stylesheets and images SHALL remain available at their existing `/assets/css/` and `/assets/images/` paths.

#### Scenario: Favicon request
- **WHEN** a browser requests `/assets/images/favicon.ico`
- **THEN** the existing favicon is returned

### Requirement: Standalone tool pages are served unchanged
The Beep page at `/beep/` and the Exercise page at `/exercise/` SHALL be served with the same markup, styles and behaviour as before. They SHALL NOT use the shared site layout.

#### Scenario: Exercise page still calculates
- **WHEN** a visitor opens `/exercise/`
- **THEN** the page shows "Morning" or "Evening" for today's date, exactly as it did before the migration

#### Scenario: Beep timer still works
- **WHEN** a visitor opens `/beep/` and starts the timer
- **THEN** the timer counts and beeps as it did before the migration

### Requirement: RSS feed is discoverable from every page
Every page served by the shared layout SHALL include a `<link rel="alternate" type="application/rss+xml">` tag in its `<head>`, pointing at the Posts RSS feed, so browsers and feed readers can autodiscover it.

#### Scenario: Feed reader autodiscovery
- **WHEN** a feed reader is pointed at `https://steveheyes.co.uk/` (or any page using the shared layout)
- **THEN** it finds the RSS feed URL in the `<head>` and can subscribe without the user pasting the feed URL

### Requirement: Unknown URLs show a custom 404 page
Any request for a URL the site does not serve SHALL return the site's own 404 page with HTTP status 404. The page SHALL use the shared site layout (nav, "Steve Heyes" home link, avatar, footer and RSS autodiscovery), SHALL NOT appear in the nav or the RSS feed, and every link and asset on it SHALL be root-absolute so it renders correctly at any path depth.

#### Scenario: Nested unknown path
- **WHEN** a visitor requests `/posts/no-such-post/extra/`
- **THEN** the response has HTTP status 404 and shows the custom 404 page with its stylesheets, fonts, avatar and emoji loaded

#### Scenario: Not a soft 404
- **WHEN** a crawler requests any unknown URL
- **THEN** the response status is 404, not 200, so the page is never indexed in place of real content

#### Scenario: Not listed anywhere
- **WHEN** a visitor views the nav on any page, or a feed reader reads the RSS feed
- **THEN** neither contains a link to the 404 page

### Requirement: The 404 page offers routes back in
The 404 page SHALL tell the visitor in plain language that the page could not be found, SHALL link to Home and to the Posts list, and SHALL list the most recent published posts (up to three, newest first, drafts excluded) with their titles, dates and descriptions. The post list SHALL come from the posts content at build time, not be hand-maintained.

#### Scenario: Latest posts follow new content
- **WHEN** the author publishes a new post and the site is rebuilt
- **THEN** the 404 page lists that post first, without the 404 page itself being edited

#### Scenario: Draft is not listed
- **WHEN** a post has `draft: true`
- **THEN** it does not appear in the 404 page's list

#### Scenario: Route home
- **WHEN** a visitor on the 404 page follows the Home link
- **THEN** they arrive at `/`

### Requirement: The 404 page shows the address that was tried
The 404 page SHALL show the path the visitor requested, as plain text, so they can spot a typo. The path SHALL never be interpreted as markup. If the path cannot be shown (for example, scripts are disabled), the page SHALL still read correctly without it.

#### Scenario: Typo in a link
- **WHEN** a visitor requests `/posts/outcomes-over-ouput/`
- **THEN** the page shows that path as text alongside the "not found" message

#### Scenario: Markup in the URL
- **WHEN** a visitor requests a URL whose path contains `<script>` or other HTML
- **THEN** the characters are displayed literally and nothing in the path is executed or rendered as HTML

#### Scenario: Scripts disabled
- **WHEN** a visitor with JavaScript disabled hits an unknown URL
- **THEN** the 404 page shows its message and routes back in, with no empty or broken placeholder

### Requirement: The 404 page is accessible
The 404 page SHALL meet WCAG 2.2 AA colour contrast, use no italic body text, give the decorative postmark no duplicate announcement to screen readers while keeping a text "page not found" message, and SHALL NOT animate when the visitor prefers reduced motion.

#### Scenario: Reduced motion
- **WHEN** a visitor with `prefers-reduced-motion: reduce` lands on the 404 page
- **THEN** the postmark appears in its final position with no animation

#### Scenario: Screen reader
- **WHEN** a screen-reader user lands on the 404 page
- **THEN** they hear that the page was not found once, followed by the routes back in
