# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
