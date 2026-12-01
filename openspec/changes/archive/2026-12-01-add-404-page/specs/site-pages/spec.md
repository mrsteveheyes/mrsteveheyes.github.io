# Spec Delta

## ADDED Requirements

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
