# posts Specification

## Purpose

Lets the author publish posts as Markdown files in the repository, with frontmatter checked at build time and drafts kept off the live site.

## Requirements

### Requirement: Posts are Markdown files
Each post SHALL be a single Markdown file in the repository's posts folder. Adding, editing or deleting a post SHALL require only adding, editing or deleting that file.

#### Scenario: Adding a post
- **WHEN** the author adds `my-first-post.md` to the posts folder with valid frontmatter and the site is rebuilt
- **THEN** the post is published

### Requirement: Post frontmatter is validated
Every post SHALL declare `title` (text), `description` (text) and `date` (a calendar date), and MAY declare `draft` (true or false, defaulting to false). The build SHALL fail if a post is missing a required field or has a field of the wrong type.

#### Scenario: Missing title
- **WHEN** a post file has no `title` in its frontmatter and the site is built
- **THEN** the build fails with an error naming the file and the missing field, and nothing is deployed

#### Scenario: Invalid date
- **WHEN** a post's `date` is `not-a-date` and the site is built
- **THEN** the build fails with an error naming the file and the `date` field

### Requirement: Posts are published at /posts/<slug>/
Each published post SHALL be served at `/posts/<slug>/`, where `<slug>` is the post's filename without the `.md` extension.

#### Scenario: Post URL from filename
- **WHEN** the posts folder contains a non-draft `why-a-build-step.md`
- **THEN** the post is served at `/posts/why-a-build-step/`

### Requirement: Post pages show title, date and body
A post page SHALL use the shared site chrome and show the post's title, its date, and its rendered Markdown body.

#### Scenario: Viewing a post
- **WHEN** a visitor opens a published post
- **THEN** they see the site nav, avatar and footer, the post title, its date and the post content

### Requirement: Drafts are not published
A post with `draft: true` SHALL NOT be built into the published site.

#### Scenario: Draft post
- **WHEN** the posts folder contains `half-done.md` with `draft: true` and the site is built
- **THEN** `/posts/half-done/` does not exist in the published site

### Requirement: An empty posts folder builds successfully
The site SHALL build and deploy successfully when there are no posts, or when every post is a draft.

#### Scenario: No posts yet
- **WHEN** the posts folder is empty and the site is built
- **THEN** the build succeeds and every other page is published as normal

### Requirement: Posts are listed on an index page
The site SHALL serve `/posts/` as an index listing every non-draft post, sorted newest first by `date`. Each entry SHALL show the post's date, its title (linked to the post), and its description.

#### Scenario: Visiting the index
- **WHEN** there are three published posts and a visitor opens `/posts/`
- **THEN** all three are listed newest first, each with its date, its title linking to the post, and its description

#### Scenario: Empty index
- **WHEN** there are no published posts (the folder is empty or every post is a draft) and a visitor opens `/posts/`
- **THEN** the page is served, and it shows a short "no posts yet" message rather than an error

#### Scenario: Drafts are hidden from the index
- **WHEN** the posts folder contains one published post and one `draft: true` post and a visitor opens `/posts/`
- **THEN** only the published post is listed

### Requirement: The index is paginated
The index SHALL paginate at 10 posts per page. Page 1 SHALL be served at `/posts/`, and page `n` (for `n >= 2`) at `/posts/<n>/`. When there is more than one page, each page SHALL link to the next and previous pages and SHALL expose a numbered page list.

#### Scenario: Within a single page
- **WHEN** there are 7 published posts and a visitor opens `/posts/`
- **THEN** all 7 posts are listed on page 1, no pagination controls are shown, and `/posts/2/` is not served

#### Scenario: Across multiple pages
- **WHEN** there are 23 published posts and a visitor opens `/posts/`
- **THEN** posts 1–10 are listed on `/posts/`, posts 11–20 on `/posts/2/`, and posts 21–23 on `/posts/3/`, with each page linking to its neighbours

#### Scenario: Current page is marked
- **WHEN** a visitor opens `/posts/2/`
- **THEN** the pagination control marks page 2 as the current page and the other page numbers are links
