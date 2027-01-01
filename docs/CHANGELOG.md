# Changelog

Chronological record of meaningful project changes. Always update this after verified work, and never remove historical entries.

## 2027-01-01

### Changed

- `src/content/devlogs/meta.json` now orders year folders newest-first: `"pages": ["2027", "2026"]`.
- Root `README.md` documents the newest-first year convention for adding future years.
- `docs/README.md` now points to `docs/updates/2027-01-01.md` as the latest dated update.

### Notes

- No 2027 content folder was created; no placeholder content was added.
- Build passed with the upcoming `2027` entry listed before the folder exists; 48 static pages generated as before.
- `format:check`, `lint`, and `typecheck` passed.
- Final end-to-end verification passed (production routes, metadata, search, sitemap, OG images, 404, pre-commit hook); a stale `.next` Turbopack font cache caused one transient build failure and was cleared with `rm -rf .next && npm run build`.
- On the user's explicit command, `devium-revamp` was pushed to `origin/devium-revamp` at `e18e473` (24 commits ahead of `main`, upstream tracking set). `main` remains untouched until launch day.

## 2026-12-29

### Added

- Branch `chore/husky-prettier` created from `devium-revamp` for formatting and pre-commit tooling.
- `.prettierrc.json`, `.prettierignore`, and `.husky/pre-commit`.
- Dev dependencies: `prettier`, `eslint-config-prettier`, and `husky`.
- npm scripts: `format`, `format:check`, `typecheck`, and `prepare: "husky || true"`.
- `docs/updates/2026-12-29.md` recording the tooling plan and implementation.

### Changed

- `eslint.config.mjs` adds `eslint-config-prettier/flat` last and ignores `.github/modernize/**`.
- Reformatted 40 tracked source and docs files with Prettier in a separate formatting-only commit.
- Updated `README.md`, `docs/README.md`, `docs/PROJECT_CONTEXT.md`, `docs/ARCHITECTURE.md`, and `docs/ROADMAP.md` to document formatting, hooks, and branch status.

### Notes

- `.prettierignore` excludes `src/content/**`, `docs/updates/**`, generated output, `public/`, `package-lock.json`, `next-env.d.ts`, and `.github/modernize/`.
- No `eslint-plugin-prettier`, `lint-staged`, CI workflow, or pre-commit production build.
- 4 granular commits on `chore/husky-prettier`, authored by `utkarsh-saxena271 <utkarshsaxena271@gmail.com>` with no AI co-author trailer; the branch was not pushed separately.
- `format:check`, `lint`, `typecheck`, and direct execution of `.husky/pre-commit` passed.
- Merged `chore/husky-prettier` into `devium-revamp` as `ff84357` (merge commit), preserving all 4 granular commits. Post-merge `format:check`, `lint`, and `typecheck` passed; the merge commit is not pushed.

### Dynamic OG images (`feat/dynamic-og-images`)

#### Added

- `src/lib/og.tsx` with a shared 1200×630 `ImageResponse` renderer using Devium's black/zinc palette, section badge, adaptive title sizing, text clamping, and domain footer.
- `src/app/api/og/route.tsx` rendering frontmatter-driven PNG cards for Learn articles, Devlogs, and a site-wide default, backed by the filtered Fumadocs source.
- Article-specific `openGraph.images` and `twitter.images` in Learn and Devlogs `generateMetadata()`.

#### Changed

- `src/app/layout.tsx` now sets `/api/og` as the default OG/Twitter image instead of the nonexistent `/og-image.png`.
- Root `README.md` and `docs/` document the dynamic share-image system and the Next.js catch-all constraint that led to the `/api/og` design.

#### Notes

- No `opengraph-image.tsx`/`twitter-image.tsx` files in catch-all routes: Next.js rejects metadata image files inside `[...slug]` segments and does not recognize re-exported `runtime`.
- No new dependencies; `next/og` is built into Next.js 16.1.1.
- 4 granular commits on `feat/dynamic-og-images`, authored by `utkarsh-saxena271 <utkarshsaxena271@gmail.com>` with no AI co-author trailer; unpushed.
- `format:check`, `lint`, `typecheck`, `build`, meta-tag checks, and 1200×630 PNG responses all passed.
- Merged `feat/dynamic-og-images` into `devium-revamp` as `128a4a1` (merge commit), preserving all 4 granular commits. Post-merge `format:check`, `lint`, and `typecheck` passed; not pushed.

## 2026-11-23

### Added

- Root `README.md` now includes a complete content authoring guide: folder conventions, frontmatter schema, MDX rules, draft behavior, and an explanation of the content pipeline.
- `docs/ARCHITECTURE.md` now has an authoritative "Current authoring rules" section under content management architecture.
- Created `docs/updates/2026-11-23.md` for this documentation work session.

### Changed

- `docs/README.md` now points to the latest dated update and describes the Fumadocs migration as completed.
- `docs/PROJECT_CONTEXT.md` now lists the current headless Fumadocs stack instead of the pre-migration stack.
- `docs/ROADMAP.md` records the post-migration documentation work.

### Notes

- No application code, routes, content files, or dependencies changed.
- No build was needed for documentation-only changes; lint and typecheck were run as a sanity check.

## 2026-11-22

### Added

- Created branch `devium-revamp` from `main`.
- Created the permanent project documentation system under `docs/`:
  - `README.md`
  - `PROJECT_CONTEXT.md`
  - `ARCHITECTURE.md`
  - `ROADMAP.md`
  - `CHANGELOG.md`
  - `updates/README.md`
  - `updates/2026-11-22.md`

### Changed

- No application code, configuration, content, UI, or package dependencies were changed.

### Notes

- Baseline inspection and architecture decisions were documented before implementation.
- The headless Fumadocs migration plan was recorded in `docs/updates/2026-11-22.md`.

### Phase 1 — Fumadocs setup

#### Added

- `fumadocs-mdx`, `fumadocs-core`, `@types/mdx`, and `zod`.
- `next.config.mjs` with `createMDX()`.
- `source.config.ts` with the content collection and One Dark Pro MDX options.
- Generated `.source/` output support, TypeScript alias, and `postinstall` generation.
- `.source/**` ESLint ignore.

#### Changed

- `package.json`, `tsconfig.json`, `.gitignore`, and `eslint.config.mjs`.

#### Removed

- `next.config.ts`.

#### Notes

- Added a compatibility shim for Next.js 16.1.1 Turbopack config parsing.
- Build, lint, typecheck, and code-highlighting checks passed.

### Phase 2 — Frontmatter

#### Changed

- Added title, description, date (where applicable), and tags frontmatter to all 37 MDX files.
- Tightened the Fumadocs schema to require `title` and `description`.

#### Notes

- No article body was changed.
- Build, lint, and typecheck passed.

### Phase 3 — Source layer

#### Added

- `src/lib/content/types.ts` with section constants and shared sidebar data shapes.
- `src/lib/content/source.ts` with one filtered Fumadocs loader and section helpers.
- `src/lib/content/navigation.ts` with adapters to `LearnNode[]` and `DevlogsTree`.

#### Notes

- Draft pages are filtered before the loader is built in production and kept in development.
- Routes and layouts still use legacy helpers until Phases 4 and 5.
- Build, lint, typecheck, section-data checks, and draft-filtering checks passed.

### Phase 4 — Learn migration

#### Changed

- `src/app/learn/[...slug]/page.tsx` now uses `getSectionPage(LEARN_SECTION, slug)`, source-backed `generateStaticParams()`, and frontmatter-based `generateMetadata()`.
- `src/app/learn/layout.tsx` now uses `getLearnTreeFromSource()` while preserving the existing sidebar UI and props.
- `src/mdx-components.tsx` exports `getMDXComponents()` and keeps `useMDXComponents` as an alias so Fumadocs-rendered MDX keeps Devium's styling and `CopyButton`.
- The Learn route uses `dynamicParams = false`; its legacy ISR export and filesystem/dynamic-import code were removed.

#### Notes

- Both real Learn routes render with the existing article wrapper, MDX classes, sidebar labels, and `next/link` behavior.
- A temporary draft was visible in development and returned a hard 404 with no draft content in production.
- Build, lint, typecheck, route checks, and draft-filtering checks passed.
- Legacy `src/lib/learn.ts` remains in place until final cleanup.

### Phase 5 — Devlogs migration

#### Added

- `src/app/devlogs/[...slug]/page.tsx` with source-backed params, metadata, and conditional article wrappers.
- `src/content/devlogs/2026/08/index.mdx` so the existing August sidebar link resolves to a real page.
- `meta.json` files for Devlogs folders to preserve the existing ascending order.

#### Changed

- Devlogs year and month index pages were moved to `index.mdx` with `git mv`.
- Two location-dependent `Link` targets in those indexes were changed to absolute URLs.
- `src/app/devlogs/layout.tsx` now uses `getDevlogsTreeFromSource()`.
- `src/app/sitemap.ts` now uses the filtered Fumadocs source for all devlog URLs, avoiding fake `/index` URLs.
- Legacy nested Devlogs routes were removed after the new catch-all route was verified.

#### Removed

- `src/app/devlogs/[year]/page.tsx`
- `src/app/devlogs/[year]/[month]/page.tsx`
- `src/app/devlogs/[year]/[month]/[date]/page.tsx`
- Temporary draft verification file used during this phase.

#### Notes

- All real Devlogs URLs returned 200 in development, including `/devlogs/2026`, `/devlogs/2026/02`, `/devlogs/2026/02/21`, `/devlogs/2026/08`, and `/devlogs/2026/08/30`.
- Unknown URLs returned 404.
- Sidebar labels and order, typography, code highlighting, images, and metadata were verified in HTML.
- A temporary draft was visible in development, excluded from production routes and sitemap, and then removed.
- Build, lint, and typecheck passed.
- Legacy `src/lib/devlogs.ts`, `src/lib/months.ts`, and `@next/mdx` remain in place until final cleanup.

### Phase 6 — Search

#### Added

- `src/app/api/search/route.ts` exposing a headless Fumadocs search endpoint from the shared source.
- `src/components/Search/SearchPalette.tsx` with a custom Devium-styled command palette, keyboard navigation, and loading/empty/error states.
- Desktop and mobile navbar search triggers that open the same palette instance.
- `Image` and `Link` MDX component mappings needed by Fumadocs structured-data generation.

#### Changed

- `src/components/Navbar.tsx` now renders the single search palette instance alongside `NavLinks`.

#### Notes

- Search uses `createFromSource(source, { language: "english" })` and `useFetchSearch()`; no `fumadocs-ui` component was added.
- Development search returned results from both sections and preserved URL casing; example counts were 26 for `docker`, 7 for `roadmap`, and 8 for `devium`.
- A temporary draft was visible in development search and absent from production search.
- The user confirmed the palette was working nicely in the browser.
- Build, lint, and typecheck passed after removing the temporary draft.
- Legacy cleanup and Learn sitemap URLs were completed in Phase 8.

### Phase 7 — Table of contents

#### Added

- `src/components/TableOfContents.tsx` with a Devium-styled sticky TOC, capture-phase scroll tracking, and `scrollIntoView()` navigation.
- `src/lib/content/toc.ts` to filter article TOC data; Devlogs can include h1 so date-only devlogs have a TOC.

#### Changed

- Learn and Devlogs article routes now pass filtered `page.data.toc` into the shared TOC component.
- MDX heading components now forward generated `id` props and include `scroll-mt-24`.
- TOC keeps its original hairline-rail pattern; only the colors were changed to match the left sidebars.
- TOC clicks scroll the article container to a 96px offset so headings sit below the navbar with a visible gap.
- Devlog image wrappers and images now use `h-auto max-w-full object-contain` so the badge and screenshots keep their original aspect ratios.

#### Notes

- The TOC appears only on `xl` screens and whenever at least one qualifying heading exists.
- No content bodies, routes, URLs, sidebars, or existing UI behavior changed.
- HTML checks showed 13 TOC links on the roadmap, 1 on a date-only devlog, 2 on a one-section devlog, and none on the intro page.
- Browser recheck of the revised TOC was completed by the user: scrolling, highlighting, rail pattern, colors, anchor gap, and corrected images all look right.
- Build, lint, and typecheck passed.

### Phase 8 — Sitemap and cleanup

#### Added

- Source-backed Learn entries in `src/app/sitemap.ts`, using the same filtered loader as Devlogs.

#### Changed

- Sidebar type imports now come from `@/lib/content/types` instead of legacy helper modules.
- Sitemap entries are sorted by URL and filtered to avoid duplicate section-root URLs.

#### Removed

- `src/lib/learn.ts`
- `src/lib/devlogs.ts`
- `src/lib/months.ts`
- `@next/mdx`, `@mdx-js/loader`, and `@mdx-js/react` from `package.json` and `package-lock.json`.

#### Notes

- `/sitemap.xml` now returns 41 URLs in development, including both Learn articles and all Devlogs year, month, and date pages.
- No fake `/index` URLs and no duplicate URLs were found.
- Build, lint, and typecheck passed.
- The migration is complete; all changes remain uncommitted on `devium-revamp`.

### AI agent instructions

#### Added

- A required project-docs section in `AGENTS.md` that points to `docs/README.md` as the mandatory agent workflow.
- Thin compatibility pointers in `CLAUDE.md`, `.cursor/rules/devium-workflow.mdc`, and `.github/copilot-instructions.md` that defer to `AGENTS.md` and `docs/README.md` instead of duplicating rules.

#### Notes

- Other agents are now directed to the same reading order, source-of-truth docs, and `docs/updates/YYYY-MM-DD.md` logging requirement.
- No application code or behavior changed.
