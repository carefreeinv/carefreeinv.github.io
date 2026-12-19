# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Added

- Added a homepage About section (`#about`) for Carefree Investments LLC
  (founded 2022): Idea Investment copy, owner bio and thumbnail for
  Daniel William Love, and Book a Session / Get Involved / Connect links.
  Nav includes About; `https://carefreeinv.com/#about` (and the
  `daniellove.com` redirect) now lands on that section.
- Added a Voice-Updated Websites service card (`#service-voice-websites`)
  right after Business Rocket Boost in the homepage Services section,
  cross-linked with Business Rocket Boost both ways, plus a matching hero
  slide (now slide 2 of 6) linking to booking. Links inside service-card
  text are styled light blue and underlined for contrast on the dark cards.
- Added a Business Rocket Boost service card (`#service-rocket-boost`) as the
  first card in the homepage Services section, with its tagline, accelerator
  description, and four launch stages (Ignition, Liftoff, Course Correction,
  Orbit), linking to booking.
- Added “Save with Grok Bot + Jev” to the homepage Articles block
  (`ARTICLES` in `index.html`), linking to the live `@carefreeinv` X Article.
- Added project filter deep links: `/?filter=Drupal,Software` (also `filters=`),
  `/#filter=Drupal,Software`, and `/#projects:Drupal,Software` pre-select those
  project filter(s) (case-insensitive, unknown names ignored) and scroll to the
  Projects section. Existing `#project-<slug>` links are unchanged.
- Added `Moon` to the homepage Projects list, linking to
  `https://carefreeinv.com/moon` (description is placeholder copy pending
  final wording).
- Added `Orbit` (Starship mission ground tracks and landing projections, beta)
  to the homepage Projects list, linking to
  `https://orbit.carefreeinv.workers.dev/`.
- Added `smky` (YAML-based Playwright smoke-test tool) to the homepage
  Projects list, linking to `https://carefreeinv.com/smky/`.
- Added a homepage Articles block (nested under media: below the Suno player,
  above the donation blurb) driven by the `ARTICLES` array in `index.html`.
  Cards show cover images, date, summary, SEO topic tags, and a link to each
  X Article. Empty array still removes the block and its nav entry.
- Layout: top article is always a full-width lead (image ~60%); remaining cards
  paginate four at a time in a two-column grid with Prev/Next (scrolls to the
  grid on page change).
- Ranking features brand-new posts first (`publishedAt` today), then effective
  views (full weight for 90 days, then `views × 90/age`), likes, and newest
  `publishedAt` — so a fresh Article leads immediately and ancient high-view
  posts do not lock the lead forever. Likes/reposts chips only show at counts
  ≥ 100.
- Topic tags (3–5 per article) may link to related homepage services
  (`#service-*`) or projects (`#project-*`); deep links briefly highlight the
  target card. JSON-LD ItemList + schema.org Article markup included.
- Populated `ARTICLES` with live `@carefreeinv` X Articles (covers, titles,
  metrics, tags); currently nine entries including “Save with Grok Bot + Jev”
  and “AMD’s Advancing AI Conference”.
- Added the Grok-only `/content-update` skill
  (`.grok/skills/content-update/SKILL.md`) documenting collect/merge/write,
  90-day views decay, tags + service/project links, and display rules. Non-Grok
  surfaces still refuse via `.claude/commands/content-update.md`.
- Added Anchor operator skills/commands `/tag`, `/push`, and `/release` (plus
  `plan_parse.py`) via scaffold upgrade.
- Added "Bueller" project card to the projects grid on the homepage.
- Added Google Analytics 4 (gtag.js, measurement ID `G-74LD7QY7FF`) to the
  `<head>` of `index.html`, so all page views on the site are reported to GA.

### Changed

- Reworded Business Rocket Boost copy on the homepage (Services intro,
  service card, and both booking buttons, now "Book Your Boost") around
  faster velocity and better efficiency; the internal stage names are no
  longer shown.
- Changed the first homepage hero slide (Business Rocket Boost) button from
  "Learn More" to "Book Your Ignition"; it still opens the same booking link.
- Refreshed homepage `ARTICLES` engagement counts from the `@carefreeinv`
  promoting posts observed on 2026-10-24. Titles, summaries, tags, and permalinks
  are unchanged. `metricsAsOf` on all eight rows is that date.
- Refreshed homepage `ARTICLES` engagement metrics (`likes` / `reposts` /
  `views` / `metricsAsOf` 2026-11-25) from live `@carefreeinv` promoting posts.
- Refreshed homepage `ARTICLES` like counts from syndication of the
  `@carefreeinv` promoting posts (2026-10-25). View counts stay at the
  2026-08-29 figures already on `dev`, because that payload has no view field.
  Titles, summaries, tags, and permalinks are unchanged.
- Removed the large heading above the hero slider so it no longer competes with
  the slide titles. The page keeps its single `<h1>` ("Business Optimization,
  Efficiency & Marketing") as visually hidden text for screen readers and
  search, the slide titles are larger, and the hero sits closer to the nav, so
  the "Learn More" button and slider controls land higher on phones.
- Renamed the "About" nav link and section to "Services" (anchor `#services`).
- Replaced the hero paragraph and single button with a featured-services slider
  (Business Optimization & Efficiency, Marketing, AI Systems Administration,
  Software Development, Website Development). Each slide has a "Learn More"
  button to the Calendly booking page. The slider autoplays whenever it is
  visible (pausing off-screen, in a hidden tab, and on hover or focus), has
  previous/next, dot, arrow-key, swipe and pause controls, and shows the first
  slide without JavaScript. Visitors who prefer reduced motion get no
  auto-advance.
- Collapsed the header menu behind a toggle button on phones (≤ 768 px): the
  logo and a menu button show by default, and the section links open in a
  full-width panel of 44 px tap rows. Escape, a link tap, or resizing to desktop
  closes it. Without JavaScript the links stay visible, and the desktop nav is
  unchanged.
- Hero now leads with the company's primary offering — business optimization,
  efficiency, and marketing services — and adds a visible "Book a Session"
  CTA button linking to Calendly. `<title>` and a new meta description match
  the same positioning; the About intro's opening sentence reinforces it.
- Refreshed homepage `ARTICLES` from live `@carefreeinv` X Articles (new rows,
  updated engagement metrics / `metricsAsOf`).
- Articles ranking now features brand-new posts first (`publishedAt` today /
  under ~24h given date-only stamps), then the existing effective-views decay.
- Upgraded the in-repo Anchor scaffold (Claude/Grok/Nemotron agent roots,
  fleet scripts, MCP servers, and plan skills) to the current Anchor checkout.

### Fixed

- `npm start` no longer crashes with an unhandled `EADDRINUSE` stack when
  port 3000 is taken. It moves to the next free port (3001–3019, then an
  OS-assigned port) and prints the URL. An explicit `PORT=` still binds
  that port or exits 1 with a short message.
- Fixed the address bar not following the Projects filters: selecting or
  deselecting a filter now updates the URL in place (no reload, no new history
  entry) to `?filter=A,B`. The default `Active` filter gives a clean URL and
  "no filters" is `?filter=all`, so a reload or shared link restores the same
  view. Other query params are kept; a stale `#filter=` / `#projects:` hash is
  dropped.
- Restore the homepage YouTube playlist embed by removing a private/deleted video ID that made the whole playlist report as unavailable; open on First Footprint and rebuild the embed follow-on queue.
