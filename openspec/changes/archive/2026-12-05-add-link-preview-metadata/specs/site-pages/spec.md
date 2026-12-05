# Spec Delta

## MODIFIED Requirements

### Requirement: Rendered appearance is unchanged
The rendered content pages SHALL look the same as before the migration: the same stylesheets, fonts, favicon, images, text and emoji headings. Each page's `<title>` SHALL follow the link-previews capability rather than the single site-wide title used before the migration.

#### Scenario: Side-by-side comparison
- **WHEN** each content page is viewed before and after the migration at mobile and desktop widths
- **THEN** there is no visible difference in layout, typography, colours, images or text

#### Scenario: Page titles differ per page
- **WHEN** the About page and the Now page are opened in two browser tabs
- **THEN** the tabs show different titles, "About — Steve Heyes" and "Now — Steve Heyes", while the pages themselves look as they did before
