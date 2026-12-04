<!-- SPECKIT START -->
Latest change (no Spec Kit, 2026-12-04): **Claude-first install box**. Manifest schema **1.2.0** adds optional
`install.claude {marketplace (GitHub owner/repo), marketplaceName (the `name` in that repo's
.claude-plugin/marketplace.json), plugin}`; all three required when the block is present, KI Hub does NOT read
marketplace.json. Stored as-is in the `artifacts.installClaude` group (migration `20261204_110037_artifact_install_claude`,
additive, verified up/down/up); `buildRecord` writes it all-null when absent so a re-scan clears it. The page builds the
Claude app steps + `/plugin marketplace add …` / `/plugin install <plugin>@<marketplaceName>` via pure
`lib/install-view.ts` (re-validates the patterns before building a command), APM stays as the second option.
`CopyButton` gained `ariaLabel`. First user: `digdir.digdir-pptx` in Altinn/team-kitt.

Active feature: **029-agentic-guideline-deck** (specify + plan + tasks + MVP implemented 2026-11-19; issue Altinn/kihub#183;
tasks 30/33 — open: Azurite proof of the blob path, hand-removal of the local deck copy, amendment/follow-ups only drafted;
suite 71 files / 761 tests, lint + `tsc` + `next build` green).
Shows the project lead's INTERN 104-slide HTML deck «Retningslinje for agentisk KI i Digdir» (v2.2,
unchanged, own player with `#N` / `#N.b` slide links) to signed-in employees: code-owned frontpage
banner → page `/retningslinje` (iframe + «Fullskjerm» button — native full screen raced against a 700 ms timeout, overlay fallback, focus goes INTO the deck so the arrow keys work — plus a small ⓘ `data-tooltip` help; no new-tab link) → files via a session-checked route
`/retningslinje/deck/<path>` (entry must be `…/index.html`: Next strips trailing slashes, the bundle uses
relative paths). **The repo AND the `ghcr.io/altinn/kihub-web` image are PUBLIC, so the deck is NEVER
committed or baked into the image**: it lives in a private blob container (`kihub-protected`, prefix
`retningslinje/`), local dev uses the gitignored `apps/web/protected-static/retningslinje/`, selected by
`MEDIA_STORAGE_MODE`. Release gate `GUIDELINE_DECK_ENABLED=true` (default off: card hidden, page and deck
404) — merging ≠ releasing; release only after Roberto Carrera confirms on #183. `DeckFrame` is the one
client component (the URL fragment never reaches the server). Reserved slug `retningslinje`. Tests use
the synthetic `tests/fixtures/deck/`, never the real deck. Gotchas: a client component must import `lib/guideline-deck-view.ts`, never `lib/guideline-deck.ts` (node fs + Azure
SDK → Turbopack panic); a CSP set in a route handler is OVERRIDDEN by `next.config.mjs` headers, so the deck CSP is
`DECK_SECURITY_HEADERS` in `security-headers.mjs` via a later config entry; Next file tracing followed `process.cwd()`
and copied a local deck into `.next/standalone`, so `outputFileTracingExcludes` + `.dockerignore` exclude
`protected-static`; stale pnpm hoisting once broke `next build` (`@floating-ui/react`) — `pnpm install --frozen-lockfile
--offline --force`. Side finding, NOT in scope: the Dockerfile does
not copy `public/` (prod `/brand/*` redirects to sign-in). Plan: `specs/029-agentic-guideline-deck/plan.md`.
Follow-up **030-deck-resume-position** (spec + plan + tasks + implemented 2026-11-20, branch `030-deck-resume-position`
stacked on 029): a refresh / later visit reopens the deck on the reader's last slide (`#N` / `#N.b`). Stored ONLY in
`localStorage` (`kihub:deck-position:<16-hex>`, key = `deckUserKey(oid)` computed on the server and passed to
`DeckFrame` as `userKey`; no server route, DB or migration). The deck moves with `pushState`/`replaceState` (no events),
so `DeckFrame` polls the same-origin frame's `location.hash` every 500 ms + on `pagehide`. Page `#N` wins at START only,
and is stripped from the page URL (`replaceState`, no reload) once the reader moves, else a refresh would snap back to it.
Pure rules in `guideline-deck-view.ts` (`resolveStartHash`, `read/writeDeckPosition`); plan: `specs/030-deck-resume-position/plan.md`.
Prior: **028-per-type-artifact-dirs** (DONE — specify + plan + tasks + implement 2026-11-17,
PR Altinn/kihub#185 stacked on 026 / PR #176; tasks 48/48; discovery-core 146,
github-client 23, web unit 261, web integration 187, lint + `tsc` clean, `next build` green).
Adds optional `discovery.artifactDirs` to `kihub.yaml`: a map from manifest type (`skill`, `agent`, …) to
directories that directly contain `<slug>/artifact.yaml`, so teams keep their own folder layout (first
case: Altinn Studio `agents/_skills/`) and only add `kihub.yaml` + one small `artifact.yaml` per artifact.
`artifactRoots` and `artifactDirs` can be combined; only listed locations are scanned (no implicit `.` when
only `artifactDirs` is given). Durable facts: everything is a **container** `{dir, type, listed}` built by
the pure `layout.ts` (`buildLayout`, `matchArtifactDirs`, `locateArtifact`, `assertNoNestedArtifacts`) that
the scanner AND both readers share, so local/GitHub parity is structural; `RepoReader.listArtifactDirs`
now takes a layout. `.` is rejected as an `artifactDirs` entry; type keys are singular (plural gets a
"did you mean" hint). Same dir under two types, or a dir the root layout reads as another type, fails the
whole scan, as do a missing listed dir and nested artifact folders when one was found through
`artifactDirs` (root-layout nesting stays allowed as in 026). Roots-only configs resolve (no
`artifactDirs` key) and hash exactly as in 026. Failure texts live in `discovery-core/src/messages.ts`
(`MARKERS`); the `/bidra` guide quotes them via `COMMON_MISTAKES[].errors` and a unit test fails if a marker
has no entry. `discovery-runs` gained a json `artifactDirs` (migration `20261117_155625_…`, verified
up/down/up). Docs updated: documentation/artifact-discovery.md, artifact-manifest.md, README, `/bidra`.
Plan: `specs/028-per-type-artifact-dirs/plan.md` (tasks.md Notes hold the implementation record).

Prior: **028-docs-navigation** (specify + plan + tasks + implement 2026-11-10; spec PR
Altinn/kihub#181 carries the implementation too). Documentation-style navigation for Pages
(`specs/028-docs-navigation/`, research R1–R16, contracts ×2, constitution 4.3.0).
- **US1 anchors + TOC (Pages and KI Læring):** `lib/headings.ts` (`extractHeadings`, `toTocTree`,
  `RESERVED_ANCHORS`) walks the Lexical body once; `LearningBody` passes a node → anchor `WeakMap`
  as `headingIds` to `dsConverterOverrides`, whose heading converter then renders
  `div.app-heading > hN[id] + a.app-heading__anchor` (other surfaces pass no map, unchanged).
  `PageToc` is one `ds-details` («På denne siden»), forced open in a right column at `width >= 75rem`.
- **US2 hierarchy:** `pages.parent` + `order`; `validatePageParent` (`lib/page-hierarchy.ts`,
  beforeValidate) refuses self/cycle/4th level with `APIError` 400. Route `(app)/[...path]`
  resolves by the LAST segment (slugs stay globally unique) and `redirect()`s (307) to
  `pageAddress()` (`lib/page-tree.ts`); addresses are computed, never stored.
- **US3 section menu:** `getPageSection` (published-only, also in preview) → `SectionNav` inside
  `DocShell`, which is `LearningShell`'s markup lifted out (no `<main>`; the 026 layout owns it).
- **Gotchas:**
  - Our field is `_pages_v.version_parent_id`; `_pages_v.parent_id` is Payload's own "version of
    which doc" column.
  - 307, never 308: a cached permanent redirect loops after a move and a move back.
  - Anchors are ASCII (`slugify`) because Payload's link validator only takes `[\w-]` after `#`.
  - Readers get the FLAT address under an unpublished ancestor (`pageAddress({ publishedOnly })`),
    so a draft's slug never leaks; preview walks the ancestors' latest versions instead.
  - A layout `id` added later must go into `RESERVED_ANCHORS` (`reserved-anchors.test.ts` fails).
  - vitest cannot parse JSX, so the heading/TOC markup is verified in the browser, not in a render
    test; the pure parts are unit-tested.
  - Generate migrations, types AND `importMap.js` with `MEDIA_STORAGE_MODE=azure` (the dev server
    in disk mode rewrites `importMap.js` without the Azure upload handler).

Prior: **026-designsystemet-alignment** (DONE — specify + plan + tasks + implement
2026-10-21; tasks 76/76; unit 267/267, lint + `tsc` clean, `next build` green).
- **What it did.** Rebuilt the employee-facing UI on Designsystemet and Digdir's profile.
  - **Theme:** `designsystemet.config.json` is Digdir's official theme with NO overrides: accent
    `#0062BA`, brand1 Rød `#F45F63`, brand2 Gul `#E5AA20`, brand3 Blå `#1E98F5`, neutral Blåsvart
    `#1E2B3C`. Full-strength brand1–3 are graphics only. Their light tints are card surfaces
    behind Blåsvart text (`.app-tint`), as on digdir.no: its card colours are exactly these
    tokens, e.g. `#F8E7C1` = brand2 `surface-tinted` (constitution v4.1.0).
  - **Markup:** plain HTML with `ds-*` classes in Server Components. `@digdir/designsystemet-react`
    is REMOVED: in 1.18 every wrapper is `'use client'`, even `Heading`. `@digdir/designsystemet-web`
    is loaded once (`components/DesignsystemetWeb.tsx`) for the Invoker Commands polyfill and
    `data-clickdelegatefor`.
  - **Removed:** the kihub layer, bridge, `kihub-fonts.css` and `portal.css`. The only app
    stylesheet is `styles/app.css`, on `--ds-*` tokens only. It defines NO custom properties of
    its own (the `--app-*` ones were removed): only `--ds-font-family`, `--dsc-*` and shiki's
    variables.
  - **Header:** Designsystemet's own site-header behaviour. There is no breakpoint: `SiteNav`
    switches to a hamburger when the nav list wraps; the panel is a Designsystemet right-hand drawer
    (`dialog.ds-dialog[data-placement=right]`, `command="show-modal"`, `closedby="any"`), with 50px hysteresis
    (`lib/header-view.ts`).
  - **Breadcrumbs:** `components/Breadcrumbs.tsx` renders the `<ds-breadcrumbs>` web component.
    It manages role, label and `aria-current` by viewport. The server renders those too, with
    `suppressHydrationWarning`.
  - **User menu:** `components/UserMenu.tsx`: a `ds-button` with a `ds-avatar` (Entra photo, else
    initials) and the name opens a Designsystemet Dropdown (`div.ds-dropdown[popover]` via
    `popoverTarget`) with Admin (contributor+), a "Mørk modus" `ds-field` switch
    (`ColorSchemeSwitch`, client) and "Logg ut" (submit tied by `form=` to a hidden server-action
    form). The switch sets `data-color-scheme` on `<html>` and the `kihub-color-scheme` cookie;
    `ThemedHtml` (now async) reads it, light by default (`lib/user-menu-view.ts`). The photo needs
    the Entra `User.Read` scope, now requested with `profilePhotoSize: 64`. It only appears after a
    fresh sign-in, and only if the tenant grants `User.Read`. Dark mode: the header logo is
    white-filtered and the footer gets a tinted ground plus top border. 0 axe violations on 14
    URLs in dark.
  - **Pagination:** `components/NewsPagination.tsx` renders the `<ds-pagination>` web component
    with our own server-rendered `ds-button` links and NO `data-current`/`data-total` (those make
    the element fill empty links client-side). It only adds `role="navigation"` and the label
    "Bla i sider", which the server renders too.
  - **Types:** `apps/web/tsconfig.json` `types` lists `@digdir/designsystemet-web` (JSX types for its
    elements, e.g. `<ds-breadcrumbs>`), `@digdir/designsystemet-types` (devDependency) and the
    generated `design-tokens-build/types.d.ts`, per designsystemet.no's setup guide. Computed
    `data-color` values are typed `Color`/`SeverityColors`, so a colour missing from the theme fails
    `tsc`. Listing `types` stops automatic `@types` inclusion, so `node` is listed too.
    `types/dom-invoker-commands.d.ts` stays: neither `@types/react` 19.2 nor Designsystemet types
    `command`/`commandfor`.
  - **Icons:** `@navikt/aksel-icons`, imported as React components. They are `'use client'`; no
    hand-made glyphs or SVGs remain.
  - **Footer:** digdir.no style, on a Blåsvart ground (`neutral-base-default`) with a TRANSPARENT
    dark-scheme inner wrapper for light text and focus tokens, plus chevron link lists.
  - **Constitution:** v4.1.0 (Design System constraint rewritten with a WCAG 2.2 AA gate in 4.0.0;
    4.1.0 allows the brand tints).
- **Verified:** 0 axe violations (incl. best-practice) and 0px overflow at 320px on 18 URLs. Each
  page has a skip link to `main#main-content`, which lives in `(app)/layout.tsx`.
- **Durable rules and gotchas:**
  - **Colour context.** `<html data-color="accent">`, so unprefixed `--ds-color-text-*` resolve to
    ACCENT (navy/blue). Neutral surfaces (content cards, nav, empty states) MUST set
    `data-color="neutral"`, and meta text uses `--ds-color-neutral-text-subtle`.
  - **Card spacing.** A `ds-card` spaces its children with `>*+*` margins, so never set `margin: 0`
    on a card child list; use `margin-inline: 0; margin-block-end: 0`.
  - **Grid sizing.** Grids holding code need `grid-template-columns: minmax(0, 1fr)`, and auto-fit
    grid items need `min-width: 0`.
  - **Body font.** Designsystemet does NOT set the body `font-family`; app.css does.
  - **Dark surfaces.** Use `data-color-scheme="dark"` (footer, subscriptions card), never
    hand-written rgba.
  - **Rich text** goes through `lib/ds-richtext-converters.tsx`. The pure heading clamp lives in
    `lib/ds-richtext.ts`, because vitest cannot parse JSX. Payload wraps output in
    `div.payload-richtext`.
  - **Scroll wrappers** for code and tables are `role="group"`, not `region`: axe requires unique
    landmark names. `.app-scroll-region` is positioned, so `ds-sr-only` captions are contained.
  - **Filters and search** are GET forms. Parsers: `parseEventsSearchParams`,
    `parseRegistrySearchParams`.
  - **Turbopack.** A parse error caught mid-edit, or deleting an imported CSS file, leaves it
    serving stale modules (hydration mismatch or a 500). Restart `next dev`.
  - **Animation.** Designsystemet animates `ds-details` opening over 0.4s, so screenshots taken
    right after a click look closed.
- **Local env (2026-10-21):**
  - Docker container `kihub-postgres` (postgres:16, `localhost:55432`, volume `kihub-pgdata`), with
    DB `kihub` (push mode, seeded with scratchpad sample data) and `kihub_build` (migrated, for
    `next build`).
  - `apps/web/.env` uses `AUTH_MODE=mock` with generated secrets.
  - axe: inject axe 4.10.2 from jsdelivr into the dev page.
- **SC-007 accepted at −36%** (2,070 → 1,330 lines) by the user, 2026-10-21; recorded in spec.md.
- **Not done:** real screen-reader and non-Chromium testing.
- **Plan files.** `specs/026-designsystemet-alignment/plan.md` (`research.md` R1–R14,
  `contracts/`, `quickstart.md`, and `tasks.md` with per-slice implementation records).

Prior (merged from main): **027-drafts-preview-pages** (specify + plan + tasks 2026-11-05; MVP T001–T030 implemented, uncommitted).
Turns on Payload's built-in versions + drafts (autosave 2s, maxPerDoc 50; NO scheduled publishing) for
news, learning-pages, projects and events. This REPLACES the hand-rolled `status` select with
`_status`. The migration copies status → _status, then backfills ONE `latest` version row per
existing doc, otherwise `find({ draft: true })` cannot see old content, then drops `status`.
Shared `lib/content-versions.ts` holds the config, and its `contentAccess` adds
`readVersions: isEditor`; without it the REST API leaks draft bodies. A «Forhåndsvis» button
(`admin.preview`) goes to `/api/preview?path=…`. That route requires an Entra session plus a
FRESH contributor+ role lookup (the JWT role is stale) and has no shared secret.
`isSafeInternalPath` blocks open redirects. It enables Next draftMode with a 60-min cookie.
`getPreviewState()` (React cache, fail closed) feeds the by-slug reads `{ preview }` and a
Designsystemet `Alert` banner. Listings NEVER show drafts. A new flat `pages` collection is
served at `(app)/[slug]`: static routes win, and `RESERVED_PAGE_SLUGS` has a route-tree drift
test. The editor is extracted from LearningPage into `lib/article-editor.ts`, and pages reuse
`LearningBody`. Scheduled publishing was DROPPED during implementation (2026-11-05): no job runner
and no `payload_jobs` table. Generate migrations/types in `MEDIA_STORAGE_MODE=azure`, otherwise
they drop `media._objectkey`.
Constitution → 3.3.0 on main (Pages module), 4.2.0 after merging with 026. Plan: `specs/027-drafts-preview-pages/plan.md`
(research R1–R15, data-model, contracts ×3, quickstart).

Prior: **026-flexible-artifact-discovery** (DONE — specify + plan + tasks + implement
2026-11-03). Repositories may commit strict root-level `kihub.yaml` v1 with 1–32 exact artifact
roots; absent config preserves `.`. Discovery still requires `<root>/<type>/<slug>/artifact.yaml`,
validates the manifest's actual repo-relative `source.path` and registered `owner/repo`, rejects
unsafe/missing roots and truncated GitHub trees, and records roots/config provenance per run. The
GitHub reader uses one cached recursive tree; local and GitHub readers compute the same portable
full-directory digest from sorted relative paths + Git blob OIDs (symlinks hash target text and are
not followed). Reconcile refuses a previously non-empty owned source becoming zero-valid before any
writes; Admins have an explicit `allowDestructiveReconcile` one-shot that resets only after success.
Artifacts store `contentDigest`; runs report `revisionChangedIds` (non-null digest changes only).
Reviews and approval/rejection decisions server-stamp version+digest snapshots. Old history is
preserved, but stale/legacy approval is not current: green Approved/Recommended indicators and the
effective recommendation are suppressed, governed lifecycle badges become warnings, and promotion
or recommendation requires a current approval. Approver/Admin can use the virtual one-shot
`reapproveCurrentRevision` control to stamp the same Approved state for new content; it is audited
and role-enforced. Migration: `20261117_154755_artifact_revision_governance` (regenerated on top of main when 026 was merged with it; first generated as `20261103_080248_...`) (additive fields only;
virtual reapproval needs no column), verified full-chain up→down→up on scratch DB
`kihub_026_flexible_discovery`. Gates: packages **118/118** (artifact-schema 17, discovery-core 75,
github-client 9, governance-core 17); web unit **251/251 across 22 files** and integration
**178/178 across 29 files** (run file-by-file because the pre-existing combined Payload/Vitest
process exits after a few files with status 0 and no summary); ESLint and `tsc --noEmit` clean;
production `next build` green against the migrated scratch DB with `AUTH_MODE=entra`. Manual UI on
`:3026` verified current → stale (no green success; re-review warning) → reapproved current. Docs:
`documentation/artifact-discovery.md`; plan: `specs/026-flexible-artifact-discovery/plan.md`.
Beads was not initialized because this checkout has no Beads workspace; Spec Kit tasks are the
durable implementation record. Constitution Check: PASS, no amendment.
Prior: **025-inter-brand-colors** (DONE — specify + plan + tasks + implement 2026-10-19).
(1) **Inter everywhere**: the local override `styles/kihub-fonts.css` points
`--kihub-font-display` at the Inter `next/font` variable and makes `.kihub-h1`–`h4` and
`.kihub-tile__title` semibold (600). Source Serif 4 is DELETED (loader, woff2, OFL); the
`"Source Serif 4"` value in the synced `kihub/tokens.css`/`tokens.ts` is now inert.
(2) **Digdir pink «Rød» `#F45F63` and yellow «Gul» `#E5AA20`** (profilveileder.digdir.no
/visuell-profil/farger/109) are named colors `pink`/`yellow` in `designsystemet.config.json`, with
`base-default` pinned. `theme:build` was verified reproducible on unchanged main, so the diff only
ADDS tokens. They are bridged as `--kihub-pink` and `--kihub-yellow`. These are
graphic colors: white text fails on both (3.2 and 2.1:1), so use dark ink (`#1E2124` gives 5.1 and
7.8:1). (3) **Frontpage tiles**: `FrontpageTile` maps the UNCHANGED enum `tinted` → `.fp-tile--pink`
and `accent` → `.fp-tile--yellow` (portal.css). Review revision (R5): frontpage cards are FLAT.
The contribute banner's light sweep and all hover color shifts and arrow motion are removed.
Card titles (tiles, subscriptions card, contribute banner) are 24px regular. Only the hero h1
and page headings keep semibold. Only the CMS option labels changed, so there is no
migration and saved prod content recolors with no editor action. The 024 hero SVG's coral was
aligned to `#F45F63`. Gotcha: `theme:build --clean` briefly deletes `design-tokens-build/kihub.css`,
so a running dev server logs a transient "Module not found" for it. Plan:
`specs/025-inter-brand-colors/plan.md`.
Prior: **024-hero-design-element** (DONE — specify + plan + tasks + implement 2026-10-19;
tasks 5/5, lint + `tsc --noEmit` clean, verified in the browser on :3024). It swaps the frontpage hero
art from the raster three-people illustration (`public/brand/hero-illustration.jpg`, deleted) to
element 1 of Digdir's "Designelementer (For skjerm)" sheet: a coral circle `#F05F63` overlapped by
a rotated navy square `#1E2B3C`. The element is extracted from the vector PDF as
`public/brand/hero-design-element.svg` (viewBox 298×180), shown via `next/image` `unoptimized`
like `kitt-logo.svg`. Image swap only: no CSS, CMS or schema change. Plan:
`specs/024-hero-design-element/plan.md`.
Prior: **020-news-hero-media** (DONE — specify + plan + tasks + analyze + implement
complete 2026-09-23; tasks 31/31; suite **382/382 across 47 files**, lint clean, `tsc --noEmit`
clean, `next build` green against the migrated scratch DB with `AUTH_MODE=entra`). Fixes awkward
cropping of news hero images on the frontpage «Siste nytt» and `/news` cards. News gets a managed
hero image: a new optional `heroImage` upload field (relationTo `media`, FK ON DELETE SET NULL),
with the old `heroImageUrl` text field KEPT as a legacy fallback. Precedence is upload > legacy >
placeholder, and URLs are not migrated. Payload's built-in `focalPoint` + `crop` are turned on for
`media`, and two sizes are added: `card` 800x500 and `card2x` 1600x1000, both
`withoutEnlargement: true`. That setting MUST be explicit: left undefined, an original short on ONE
axis is UPSCALED by Payload's `resizeWithFocalPoint`. `Media` is now ungrouped (shared by news +
KI Læring). Pure helpers `resolveHeroSource` / `pickCardImage` / `pickArticleImage` live in
`lib/news-view.ts`:
- cards use a card srcset only when that size is exactly 16:10, otherwise a reading-width
  fallback, and ALWAYS set `object-position: focalX% focalY%` (`??` so 0 is honoured);
- srcset candidates are deduped by width, because a small original is stored as the SAME file
  for several sizes;
- the article page uses `content`/`content2x` with `sizes="(max-width: 1200px) 100vw, 1200px"`
  (the article column is full content width since #148) and is never cropped;
- media URLs get `?v=updatedAt`, because re-framing overwrites same-named files.
One additive migration, `20260924_080748_news_hero_media`. `focal_x`/`focal_y` ALREADY existed
from 014's media migration, because Payload creates them even while disabled. New optional env
**`MEDIA_PUBLIC_HOSTNAME`** (azure mode only) feeds `resolveMediaSelfFetchAllowList` →
`Media.upload.skipSafeFetch`, scoped to that host + `/payload-api/media/file/*`. Payload's API route
is `/payload-api`, NOT `/api`. The allow-list is needed because re-framing an ALREADY-SAVED image
makes Payload re-fetch the original over our public origin. It is SET on `kihub-web` (2026-09-24, revision `--0000020`) to
`kihub-web.happypond-fe66d7a5.norwayeast.azurecontainerapps.io`, and since 2026-10-08 (revision `--0000025`, custom
domain cutover) to `kihub.digdir.no`. After 020 deploys, run quickstart §6. Gotchas:
- a partial API update that only sets `focalX`/`focalY` stores the numbers but does NOT regenerate
  files. Payload needs `uploadEdits` + the full doc (`filename`, `url`) in the body, which is what
  the admin sends;
- `sharp().extract().stats()` measures the whole INPUT image, so use `.toBuffer()` first in tests;
- push-mode hangs every integration test when the local DB holds schema another branch lacks. While
  019 was unmerged, the shared `kihub` DB had its footer table, so 020 work ran on per-branch
  clones (`kihub_020`, then `kihub_020b` after the rebase) instead of touching the shared DB.
Rebased onto #151 (019) on 2026-09-24 and the migration REGENERATED, because a migration's `.json`
snapshot must include every earlier migration's schema, or the next `migrate:create` re-creates
that schema. The 48px portal overflow found while verifying this is fixed separately in #153. For
details read `specs/020-news-hero-media/plan.md` (with `research.md` R1–R11, `data-model.md`,
`contracts/` x2, `quickstart.md`, and `tasks.md` Notes for the implementation record).
Constitution Check: PASS, no violations, no amendment.
Prior: **017-fix-subscriptions-banner** (DONE — specify + plan + tasks + implement
complete 2026-09-15, PLUS a post-implementation revision the same day after direct user review;
tasks 19/19 + 4 revision tasks T020–T023; suite **360/360 across 46 files**, lint clean,
`tsc --noEmit` clean; prod build TypeScript-compiles clean, blocked only on the pre-existing
`AUTH_MODE=mock` production gate, unrelated to this feature). Fixes Altinn/kihub#144 — the
frontpage "Støttede KI-abonnementer i Digdir" banner rendered "GitHub Copilot"/"Claude Teams" as
bordered `<span>`s styled like buttons that did nothing on click (false affordance), with no path
to request-access instructions. **Shipped design** (after the revision — see research.md R5 for
the superseded first pass): a dark **`.kihub-card--inverted`** card (new card variant, reusing the
pre-existing `--kihub-surface-inverted`/`--kihub-text-inverted` tokens) with two fully pill-shaped
chip buttons ("GitHub Copilot"/"Claude Teams") and a rectangular icon-led CTA
("ⓘ Hvordan bestille tilgang?") below them, matching the issue's own attached inspiration image.
Clicking any of the three opens a real **Designsystemet `Dialog`** (`@digdir/designsystemet-react`)
with the explanation/instructions — chosen because the constitution names Designsystemet as the
default for "dialogs," and because the user explicitly asked for a modal instead of a
layout-shifting dropdown. Trigger buttons are plain kihub-styled `<button>`s, NOT Designsystemet's
`Button` — the dark/pill look can't be expressed without restyling that primitive, which the
constitution prohibits — opened via the native declarative `command="show-modal"`/`commandfor`
HTML Invoker Commands attributes (typed via a new `apps/web/src/types/dom-invoker-commands.d.ts`
declaration-merge, since `@types/react` 19.2 doesn't type them yet on plain elements). This keeps
the site's client-component count at the three it had before (`SearchBar`/`CopyButton`/`SiteNav`)
for OUR OWN code — Designsystemet's `Dialog`/`Button` are themselves `'use client'`, but a Server
Component can render them as leaves without becoming one itself. Two RSC-specific bugs hit and
fixed along the way, both worth remembering for any future Designsystemet-`Dialog` usage: (1)
`<Dialog.Block>` (property access on the imported `Dialog`) renders as `undefined` at server-render
time because `Dialog` is a Client Component and its server-side "client reference" placeholder
doesn't support static sub-property access the way the callable itself works — fix: import
`DialogBlock` as its own named export instead; (2) a `<Dialog>` nested INSIDE
`.kihub-card--inverted` renders fully invisible (white-on-white) text, because a native `<dialog>`
stays in its original DOM position for CSS inheritance purposes even though it *paints* in the
browser's top layer — fix: render all `<Dialog>`s as siblings of the card, not children.
`Chip.href` (dead — never set by defaults, unused once chips stopped navigating) was REMOVED from
the schema, not just left inert; `Chip.description` and a new
`subscriptions.requestAccess: {label, body}` group were added to the `frontpage` global
(`apps/web/src/globals/Frontpage.ts`, `lib/site-content-defaults.ts`, `lib/site-content.ts`'s
`mergeFrontpage`) — this content-model part was untouched by the revision. One additive migration
(`20260915_101941_subscriptions_request_access` — two `ADD COLUMN` + one `DROP COLUMN`, no table
drop involved so, unlike 014/015/016, it did NOT hit the CASCADE/named-drop generator bug; still
verified up+down clean on scratch DB `kihub_migtest_017`). Gotcha worth keeping: after editing
`Frontpage.ts`/`site-content-defaults.ts` and regenerating types, the LOCAL push-mode dev DB still
has the OLD schema until something calls `getPayload()` against it — and because this change
included a column DROP (not just additive columns like every prior feature), Payload's push-mode
schema reconciliation blocked on an interactive "data loss" confirmation that a non-interactive
`vitest` run can't answer, hanging every integration test's `beforeAll` for a full 120s timeout
each (a 47-minute red suite). Fix: apply the migration's `up()` SQL directly to the local `kihub`
DB via `psql` before rerunning tests — after that, push-mode sees the schema already matches and
stops prompting. For technologies, structure, and context read the plan:
`specs/017-fix-subscriptions-banner/plan.md` (with `research.md` — R5 is the revision record,
`data-model.md`, `contracts/` ×2, `quickstart.md`; `spec.md` for requirements, updated post-revision
for FR-003/FR-009; `tasks.md` for what shipped, including the T020–T023 revision). Constitution
Check: PASS, no violations, no amendment needed — this extends the existing `subscriptions` group
on the `frontpage` global, not a new Product Module. Trade-off knowingly accepted (updates spec.md
FR-009): unlike this codebase's other disclosures (native `<details>`, JS-independent everywhere),
the HTML Invoker Commands API is zero-JS only in browsers that implement it natively (verified:
Chrome/Chromium 152) — older browsers depend on `@digdir/designsystemet-web`'s polyfill JS. This
was an explicit, informed request (real modal + Designsystemet), not an oversight. Verified live
via browser (mock sign-in, `Ada Employee`, on a FRESH tab to rule out stale console history from
earlier iterations): both chip dialogs and the CTA dialog open with correct heading/body content,
close via the × button, zero console errors/hydration warnings. NOTE: this browser-automation
harness's synthetic Escape-key events did not reliably close the dialog (mouse-driven open/close
via the × button worked every time) — same class of limitation already seen with the first
`<details>` pass's Enter/Space, left unresolved as a suspected tooling/CDP limitation rather than
an app defect, since Escape-closes-`<dialog>` is native, spec-mandated HTML behavior with no JS
involved — a real keyboard press was not independently verified in this session.
Prior: **016-fix-frontpage-banner-links** (DONE — specify + plan + tasks + implement
complete 2026-09-11; tasks 19/19; suite **356/356 across 45 files**, lint clean; prod build
TypeScript-compiles clean, blocked only on the pre-existing `AUTH_MODE=mock` production gate,
unrelated to this feature). Fixes Altinn/kihub#135 — frontpage tiles "Verktøy" and "KI Prosjekter
i BOD" both linked to `/registry`. Adds a fifth native-content module, **Projects**: a flat,
News-shaped collection (`title`/`slug`/`summary`/richText `body`/draft-published `status`/`order`
— no category hierarchy like Learning, no author/tags/hero-image/pagination like News, per Start
Simple/YAGNI), collection `projects` (`apps/web/src/collections/Project.ts`), read layer
`lib/projects.ts`, routes `/prosjekter` (list) + `/prosjekter/[slug]` (detail), one additive
migration (`20260911_101007_projects`, hand-patched `down` with `IF EXISTS` — same generator bug
as `20260810_090312_learning_pages`, verified up+down clean on scratch DB `kihub_migtest_016`).
Frontpage tile default href changed to `/prosjekter` ONLY for "KI Prosjekter i BOD"; "Verktøy"
stays `/registry` unchanged (regression-pinned by `tests/unit/frontpage-defaults.test.ts`). For
technologies, structure, and context read the plan:
`specs/016-fix-frontpage-banner-links/plan.md` (with `research.md`, `data-model.md`, `contracts/`
×2, `quickstart.md`; `spec.md` for requirements; `tasks.md` for what shipped). Constitution Check:
PASS, no violations — constitution bumped to v3.2.0, adding Projects as a fifth Product Module,
the same precedent as Learning's v3.1.0 addition. Verified live via browser: created + published
a project in `/cms`, saw it on `/prosjekter` + its detail page, confirmed a deleted/unknown slug
404s, then deleted the test doc.
Prior: **015-multi-source-agents** (DONE — specify + plan + tasks + analyze + implement
complete 2026-08-12; tasks 38/38 — T038's real-repo pass done against Altinn/team-kitt: PAT
must be ≤366d (Altinn org policy), scan succeeded with a live ownership takeover ('1 overtatt
fra annen kilde') because the repo's agent shares its id with the local demo seed. Suites:
**web 346/346 across 42 files**, packages 63 (schema 17, discovery-core 24, github-client 5,
governance-core 17), lint clean, prod build green vs migrated scratch `kihub_migtest` +
`AUTH_MODE=entra`). For technologies, structure, and context read the plan:
`specs/015-multi-source-agents/plan.md` (with `research.md` R1–R12, `data-model.md`,
`contracts/` ×3, `quickstart.md`; `spec.md` for requirements). Two capabilities: (1)
**source-scoped reconcile** — `artifacts` gains a nullable indexed `discoverySource`
relationship (FK ON DELETE SET NULL; do NOT name it `source`, that's the manifest group);
`reconcile(payload, scanned, {sourceId})` (REQUIRED third param) stamps ownership on every
upsert (ownership-by-last-sighting: null→`adopted`, other→`reassigned`, both new IndexReport
fields + persisted on `discovery-runs`) and deactivates ONLY
`active AND discoverySource=sourceId AND ∉seen` — legacy null-source rows are never deactivated,
no migration backfill (adoption converges on first scan). (2) **`agent` artifact type** —
`ARTIFACT_TYPES`+`'agent'`, `TYPE_DIRS`+`'agents'` (github-client needs ZERO changes, its
TYPE_DIR_SET derives), manifest schema 1.0.0→1.1.0 (regenerate committed JSON schema + docs),
optional sibling `agents/<slug>/agent-card.json` (A2A v1.0) fetched in `scanRepo` ONLY for valid
type=agent manifests, validated TOLERANTLY (new `artifact-schema/src/agent-card.ts`, only `name`
required, unknown keys pass through, 256KB cap), stored verbatim jsonb `artifacts.agentCard`
(cleared to null when card missing/invalid — never blocks registration, errors →
`cardIssues` on the run), rendered by new server-only `AgentCardPanel` between Install and
README. Plus greenfield Norwegian type-label map `lib/registry-view.ts` (NO label map exists
today — UI renders raw enum values; wire CatalogFilters/ArtifactCard/detail/Artifact.ts
options). ONE additive migration (enum ADD VALUE 'agent' is txn-safe on PG≥12 because unused in
same txn; down needs the 014 IF EXISTS hand-patch). No constitution amendment — Principle III
already names "agent definition". Search untouched (type not in tsvector; card search deferred).
Constitution Check: PASS, no violations.
Implementation notes worth keeping: reconcile reads the row's previous owner BEFORE the update
(the update overwrites it — the in-memory test fake returns live references and caught this);
`ReconcileOptions.sourceId: null` is the explicit break-glass mode (upserts leave ownership
untouched, zero deactivation) used by `scripts/index-artifacts.ts`; the type↔dir consistency
check lives in `toRawArtifact` via a `DIR_FOR_TYPE` map (policies→policy means no naive
's'-strip); the generated migration
(`20260812_131624_agents_multisource`) got the usual `IF EXISTS` down hand-patch and its
`ALTER TYPE ADD VALUE 'agent'` runs fine inside Payload's txn on PG16 (value added, never used
in-txn); its `down` recreates the enum WITHOUT 'agent' so it fails by design if agent rows
exist; zod v4 `.loose()` objects preserve unknown card fields; card errors use the
validateManifest `"path: message"` format; two integration tests migrated to the new reconcile
signature (`reconcile.test.ts` got a real source row because it asserts deactivation;
`reindex-preserves.test.ts` uses `sourceId: null`). Local dev DB holds 015 demo data (`digdir.security-review` owned by disabled source
`demo-015`) plus the REAL source `team-kitt` (Altinn/team-kitt@main, tokenEnvVar
GITHUB_TOKEN_AGENTS in apps/web/.env, 90-day fine-grained PAT) which now owns
`digdir.support-copilot` with its card. Field gotchas from the real-repo test worth remembering:
a manifest filename with a TRAILING SPACE ('artifact.yaml ') and files at the wrong depth
(agents/artifact.yaml instead of agents/<slug>/artifact.yaml) are both silently invisible to
discovery — the tree regex simply never matches; also apps/web/.env line 21 emits a harmless
'tenant-id: no such file or directory' when shell-sourced (unquoted value, worth fixing).
Prior: **014-learning-pages** (DONE — specify + plan + tasks + implement complete; suite
**328/328 across 37 files**, lint clean, prod build compiles + typechecks + generates all routes;
`specs/014-learning-pages/plan.md`). It adds **KI Læring** — the constitution's fourth
module (v3.1.0) — as a learning library: editors curate categories → subcategories → pages in
`/cms`, employees read at `/laering` behind a persistent left sidebar tree, kihub-restyled,
Norwegian. **4 new collections** (`learning-categories`, `learning-subcategories`,
`learning-pages`, and `media` — KI Hub's FIRST managed uploads), **an additive migration**, and
**2 new deps**: `shiki@4.4.3` + `@payloadcms/storage-azure@3.85.2` (exact peer pin on Payload
3.85.2). Key decisions, all in research.md: `<RichText>`'s JSX converters are SYNCHRONOUS →
shiki `createHighlighterCoreSync` + JS regex engine (no WASM in `.next/standalone`), module-scope
singleton, rendered as React elements (never `dangerouslySetInnerHTML`); Payload's premade
`CodeBlock` reused with a curated 8-language map whose ids serve both Monaco (admin) and shiki;
syntax colours are `--shiki-token-*` ALIASES of Designsystemet text-role tokens (the 012
event-colour pattern, `portal.css:194`) — the one recorded Design System deviation; the sidebar is
native `<details>` (works with JS off, FR-005) so the feature adds ZERO client components; explicit
`order` field, NOT Payload's `@experimental` `orderable`; flat addresses `/laering/<slug>` so
reorganising never breaks links; tree = 3 queries at `depth: 0` + a pure `buildLearningTree`.
Shipped shape: `lib/learning.ts` (read layer, 3 queries at `depth: 0`) + pure `lib/learning-view.ts`
(`buildLearningTree` / `learningPageHref` / `formatLearningUpdated` / `LEARNING_CODE_LANGUAGES`) +
`lib/learning-code.ts` (sync shiki singleton, `highlightCode` with the REQUIRED unloaded-language
guard) + `lib/media-storage.ts` (`MEDIA_STORAGE_MODE`); components `LearningShell` / `LearningNav` /
`LearningBody` / `LearningCodeBlock` / `LearningImage`; routes `/laering` + `/laering/[slug]`;
`portal.css` section `014 /laering` incl. the `--shiki-token-*` aliases. TWO migrations
(`..._learning_pages`, `..._media_uploads`), both hand-patched with `IF EXISTS` on the constraint /
index drops — the generated `down` drops tables with CASCADE and then drops the same FKs by name,
which aborts the transaction (first new-collection migration since baseline, so it had not surfaced).
`CopyButton` gained a `copiedLabel` prop (was hardcoded English).
Gotchas worth remembering: a Next layout cannot see a CHILD segment's `[slug]`, so the shell is a
COMPONENT not `layout.tsx`; `payload migrate` against the local push-mode DB PROMPTS "data loss will
occur" — verify migrations on a scratch DB instead; `@payloadcms/storage-azure` requires
`baseURL` (non-optional, despite the docs table) so `AZURE_STORAGE_ACCOUNT_BASEURL` is mandatory in
azure mode; `next build` is the ONLY gate that caught two implicit-`any`/type errors (vitest + eslint
both passed), and in this environment it still needs a migrated scratch DB + non-mock AUTH_MODE
(`prodMigrations` prompts against a push-mode DB; the app rejects `AUTH_MODE=mock` in production).
**Fonts are now self-hosted from files** (`apps/web/src/fonts/`, `next/font/local`, latin variable
woff2 + OFL licences) — `next build` no longer needs network at all, verified with the sandbox on.
Google served ONE variable file per family for every requested static weight, so the committed files
are byte-identical to what `next/font/google` was fetching: a build-reliability change, not a visual
one, and `kihub-fonts.css` needed no edit because the CSS variable names are unchanged.
Release notes: (1) editors must add the "KI Læring" nav entry in `/cms` → Site Chrome in any env whose
`site-chrome` global was already saved — `mergeSiteChrome` treats a saved nav as authoritative and no
migration touches editor-owned content; (2) **durable image storage is DONE (2026-08-10)** and never
needed the platform team — the account has Contributor at subscription + RG scope, so a private
`kihub-media` container was created on `stkihubmedia` (`rg-kihub-app`, `norwayeast`) and `kihub-web`
already carries `MEDIA_STORAGE_MODE=azure` + the three settings, connection string as a container-app
secret (revision `--0000002`, Healthy). Verified by write/read/delete round-trip; anonymous blob GET
returns 409, so files are only reachable via Payload's authenticated route. `Microsoft.Storage` had to
be registered on the subscription first — before that even `az storage account check-name` fails with
a misleading `SubscriptionNotFound`. Local dev still defaults to `disk`. Deployment of 014 itself is
still blocked on the TWO remaining identity items (digdir sign-in app registration, deploy-SP role
grant) — `kihub-web` runs a pre-014 image that ignores the new vars.
Prior: **013-news-page-redesign** (DONE — suite 212/212 across 28 files, lint + prod build green),
`specs/013-news-page-redesign/plan.md`. It rebuilt `/news` ("Nyheter") as a kihub-restyled editorial
card grid (16:10 media well + serif headline + nb-NO date + summary, 2-up/1-up, each card ONE link)
with server-rendered `?page=N` pagination (`NEWS_PAGE_SIZE` 12, Norwegian controls, malformed → page
1, out-of-range → clamp) and a restyled article page. Durable facts: one `NewsCard`
(`headingLevel` 2|3) — `FrontpageNewsCard` was DELETED; pure `lib/news-view.ts`
(parseNewsPageParam / buildPagination / formatNewsDate); `lib/news.ts` has
`listPublishedNewsPage()` and NO `featured`-first sort, so `News.featured` is inert for news.
Prior phases: Phase 1 (foundation)
`specs/001-phase1-foundation/`; Phase 2 (catalog) `specs/002-catalog/`; Phase 3 (governance)
`specs/003-governance/`; Phase 4 (automated discovery) `specs/004-automated-discovery/`; Phase 5
(full-text search) `specs/005-fulltext-search/`; Phase 6 (editor back-office)
`specs/006-editor-backoffice/`; Phase 7 (news) `specs/007-news/`; governance-UI reconcile
`specs/008-governance-ui-reconcile/`; Phase 8 (calendar/events) `specs/009-calendar-events/`;
home-page widgets `specs/010-home-widgets/`; frontpage redesign `specs/011-frontpage-redesign/`
(DONE, suite 134/134 → now 141/141 with deploy-phase tests); events page redesign
`specs/012-events-page-redesign/` (DONE, suite 187/187 across 27 files, lint + prod build green).
Governance rules:
`.specify/memory/constitution.md` (v3.1.0 — KI Hub is an employee portal: Registry + News +
Calendar + Learning, two surfaces; Learning is native Payload content, NOT an artifact, and the
Registry principles I/III/IV/V/VI do not apply to it; Design System constraint = Designsystemet as
FOUNDATION with the generated
KI Hub theme (`designsystemet.config.json` + `pnpm --filter web theme:build`) + kihub token layer;
custom presentational components sanctioned on the tokens).
<!-- SPECKIT END -->
