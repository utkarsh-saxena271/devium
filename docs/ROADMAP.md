# Roadmap

## Current initiative

`devium-revamp` is the single launch-ready branch: the headless Fumadocs migration, Husky + Prettier tooling, and dynamic OG / Twitter share cards merged from `feat/dynamic-og-images` in `128a4a1`. Next step is the launch-day merge of `devium-revamp` into `main`.

The completed prior initiative was the headless Fumadocs migration on `devium-revamp`: better content architecture, search, sidebars, metadata, and TOC while keeping the existing Devium UI and every public URL unchanged.

## Work status

| Phase                                       | Status                 |
| ------------------------------------------- | ---------------------- |
| Phase 0 — Documentation and handoff system  | Completed              |
| Phase 1 — Dependencies and MDX build plugin | Completed and verified |
| Phase 2 — Frontmatter                       | Completed and verified |
| Phase 3 — Source layer                      | Completed and verified |
| Phase 4 — Learn migration                   | Completed and verified |
| Phase 5 — Devlogs migration                 | Completed and verified |
| Phase 6 — Search                            | Completed and verified |
| Phase 7 — Table of contents                 | Completed and verified |
| Phase 8 — Sitemap and cleanup               | Completed and verified |

## Completed

### Phase 0 — Documentation and handoff system

- Inspected the existing codebase and content architecture.
- Verified the current routing, MDX build setup, sidebar data sources, sitemap, and MDX component setup.
- Confirmed that no `docs/` directory existed before this session.
- Created branch `devium-revamp` from `main`.
- Created the permanent documentation and handoff system in `docs/`.
- Recorded the approved architecture and phased implementation plan.

Files created:

- `docs/README.md`
- `docs/PROJECT_CONTEXT.md`
- `docs/ARCHITECTURE.md`
- `docs/ROADMAP.md`
- `docs/CHANGELOG.md`
- `docs/updates/README.md`
- `docs/updates/2026-11-22.md`

### Phase 1 — Fumadocs dependencies and MDX build plugin

- Added `fumadocs-mdx`, `fumadocs-core`, `@types/mdx`, and `zod`.
- Added `next.config.mjs`, `source.config.ts`, `.source/` generation, TypeScript alias, and ESLint/Git ignores.
- Added `postinstall` to generate Fumadocs files after install.
- Removed `next.config.ts`.
- Preserved `rehype-pretty-code` with `one-dark-pro` and disabled Fumadocs' default code plugin.
- Added a Turbopack compatibility shim for Next.js 16.1.1.

Verification recorded in `docs/updates/2026-11-22.md`:

- `npm run build` passed.
- `npm run lint` passed.
- `npx tsc --noEmit` passed.
- One Dark Pro output verified in generated HTML.

### Phase 2 — Frontmatter

- Added frontmatter to all 37 MDX files without changing any article body.
- Tightened the Zod schema: `title` and `description` are required; `date` must match `YYYY-MM-DD` when present.
- `date` is derived from devlog paths.
- Verified with `npm run build`, `npm run lint`, and `npx tsc --noEmit`.
- Verified with git diff that no content lines were deleted or modified.

### Phase 3 — Source layer

- Created `src/lib/content/types.ts`, `src/lib/content/source.ts`, and `src/lib/content/navigation.ts`.
- Built one Fumadocs loader from `content.toFumadocsSource()` with `baseUrl: "/"`.
- Filtered `draft: true` pages out of the static source in production while keeping them in development.
- Added helpers for section pages, section params, and section page lookup.
- Added adapters that produce the existing `LearnNode[]` and `DevlogsTree` shapes.
- Verified both sections, URL casing, page lookup, and tree output with a temporary inspection endpoint.
- Verified that a temporary draft appeared in development and disappeared in production.
- Removed all temporary verification files.
- Verified with `npm run build`, `npm run lint`, and `npx tsc --noEmit`.

### Phase 4 — Learn migration

- Rewrote `/learn/[...slug]` to use `getSectionPage(LEARN_SECTION, slug)` and render `page.data.body`.
- Added frontmatter-based `generateMetadata()` for Learn articles.
- Replaced the first-20 filesystem static params with source-backed params for all Learn pages.
- Passed the existing MDX components into the Fumadocs body through a new `getMDXComponents()` getter; kept `useMDXComponents` as an alias.
- Removed the route's legacy ISR and `dynamicParams = true`; set `dynamicParams = false` so only source-generated Learn URLs are routable.
- Swapped the Learn layout to `getLearnTreeFromSource()` without changing `SideBar` markup or props.
- Verified the real Learn routes, MDX styles, `next/link` import, sidebar labels, metadata, draft visibility in development, and draft exclusion in production.
- Verified with `npm run build`, `npm run lint`, and `npx tsc --noEmit`.
- Kept `src/lib/learn.ts` in place for Phase 8 cleanup.

### Phase 5 — Devlogs migration

- Converted year and month index pages to `index.mdx` and added a factual August month index so `/devlogs/2026/08` works.
- Added `meta.json` ordering files that preserve the existing ascending year, month, and date sidebar order.
- Added `/devlogs/[...slug]` using `getSectionPage(DEVLOGS_SECTION, slug)` and source-backed `generateStaticParams()` for every devlog page.
- Added frontmatter-based metadata with date-based Devlog titles, canonical URLs, Open Graph fields, and Twitter cards.
- Preserved the existing date-page and year/month article wrapper classes.
- Set `dynamicParams = false`; unknown URLs return a hard 404.
- Swapped the Devlogs layout to `getDevlogsTreeFromSource()` without changing sidebar markup or props.
- Removed the legacy nested `[year]`, `[year]/[month]`, and `[year]/[month]/[date]` routes after verification.
- Updated `src/app/sitemap.ts` to use the filtered source so `index.mdx` files do not produce fake `/index` URLs.
- Verified all real Devlogs URLs, sidebar labels/order, typography, code highlighting, images, metadata, and draft visibility in development and exclusion in production.
- Build, lint, and typecheck passed.
- Legacy `src/lib/devlogs.ts`, `src/lib/months.ts`, and `@next/mdx` remain in place until final cleanup.

### Phase 6 — Search

- Added `src/app/api/search/route.ts` using `createFromSource(source, { language: "english" })` and the shared filtered Fumadocs loader.
- Added `src/components/Search/SearchPalette.tsx` as a custom Devium-styled command palette using `useFetchSearch()`.
- Added one palette instance to `src/components/Navbar.tsx`; desktop and mobile triggers share that single dialog.
- Implemented `Cmd/Ctrl + K`, `Esc`, arrow-key navigation, `Enter` navigation, loading, empty, and error states.
- Added `Image` and `Link` to `getMDXComponents()` so Fumadocs structured-data generation can index existing MDX without import errors.
- Verified `/api/search` returns results from both sections and preserves URL casing, including `/learn/Roadmaps/Web-Development/roadmap`.
- Verified a temporary draft appeared in development search and was excluded from production search.
- Verified the homepage HTML exposes two triggers for the same `devium-search-palette` dialog.
- Build, lint, and typecheck passed after removing the temporary draft.

### Phase 7 — Table of contents

- Added `src/components/TableOfContents.tsx`, a headless client component with capture-phase scroll tracking and smooth scrolling within the article's `<main>` container.
- Added `src/lib/content/toc.ts` to filter `page.data.toc`; Learn uses h2/h3, Devlogs also includes h1 so date-only devlogs have a TOC.
- Passed the filtered TOC from both Learn and Devlogs article routes.
- Added a sticky right rail inside the existing `max-w-5xl` article shell on `xl` screens, with no TOC below `xl`.
- Kept the original hairline-rail pattern and changed only the colors to match the left sidebars: `slate-400` resting text, `zinc-800` rules, and `zinc-100` active text with a `zinc-300` rule.
- Clicked headings land 96px below the top of the scroll container, leaving a visible gap under the navbar.
- The TOC appears whenever at least one qualifying heading exists.
- Fixed `src/mdx-components.tsx` to forward generated heading IDs, which were previously dropped by the custom h1–h4 components.
- Verified the roadmap page shows 13 heading links, a date-only devlog shows 1, a one-section devlog shows 2, and the intro page shows no TOC.
- Fixed the two image-heavy devlogs to use natural aspect ratios (`h-auto max-w-full object-contain`) instead of fixed/percentage heights with `object-cover`.
- Build, lint, and typecheck passed.

### Phase 8 — Sitemap and cleanup

- Finished source-backed sitemap generation by adding all Learn article URLs alongside Devlogs year, month, and date URLs.
- Added a shared section-entry helper so both sections use the filtered Fumadocs source, preserve URL casing, sort deterministically, and skip duplicate section-root URLs.
- Updated the Devlogs and Learn sidebar type imports to use `@/lib/content/types`.
- Removed legacy `src/lib/learn.ts`, `src/lib/devlogs.ts`, and `src/lib/months.ts`.
- Removed unused `@next/mdx`, `@mdx-js/loader`, and `@mdx-js/react` packages; `package.json` and `package-lock.json` were updated.
- Verified `/sitemap.xml` in development contains 41 URLs, including both Learn articles, no fake `/index` URLs, and no duplicates.
- Build, lint, and typecheck passed.

### Post-migration documentation

- Rewrote root `README.md` with the current project overview, stack, local commands, project structure, content format, MDX authoring rules, and content pipeline explanation.
- Added current content authoring rules to `docs/ARCHITECTURE.md`.
- Updated `docs/PROJECT_CONTEXT.md` to describe the current headless Fumadocs stack.
- Updated `docs/README.md` to point to `docs/updates/2026-11-23.md` and to mark the migration as completed.
- Created `docs/updates/2026-11-23.md` for this work session.

### Tooling branch — Husky and Prettier (`chore/husky-prettier`)

- Created `chore/husky-prettier` from `devium-revamp` at `e699556`.
- Added `prettier`, `eslint-config-prettier`, `husky`, `.prettierrc.json`, `.prettierignore`, and `.husky/pre-commit`.
- Added `format`, `format:check`, `typecheck`, and `prepare` scripts.
- Added `eslint-config-prettier/flat` last in `eslint.config.mjs`, and ignored gitignored `.github/modernize/**` runtime hooks in ESLint and Prettier.
- Reformatted 40 tracked source and docs files in a formatting-only commit; `src/content/**` and `docs/updates/**` were left untouched.
- Documented the tooling in `README.md` and `docs/`.
- Recorded 4 granular commits, authored by the repository's existing git identity with no AI co-author trailer; the branch is not pushed.

### Dynamic OG images (`feat/dynamic-og-images`)

- Added `src/lib/og.tsx` with a shared 1200×630 `ImageResponse` card renderer using Devium's black/zinc palette and Satori-compatible inline flex styles.
- Added `src/app/api/og/route.tsx` on the Node.js runtime, reading `section` and `slug` and looking up pages via the filtered Fumadocs source.
- Updated `src/app/layout.tsx`, `src/app/learn/[...slug]/page.tsx`, and `src/app/devlogs/[...slug]/page.tsx` to point `openGraph.images` and `twitter.images` at `/api/og` (site default) or `/api/og?section=...&slug=...` (per article), replacing the broken static `/og-image.png` reference.
- Verified production build, HTML meta tags, and four distinct 1200×630 PNG responses.
- Recorded 4 granular commits on `feat/dynamic-og-images`, unpushed.

## In progress

None. The headless Fumadocs migration, Husky + Prettier tooling, and dynamic OG images are all implemented, merged into `devium-revamp`, and verified.

## Remaining planned phases

None. Remaining work is launch coordination:

1. Push `devium-revamp` — done (`origin/devium-revamp` matches local at `e18e473`, 24 commits ahead of `main`).
2. On launch day, merge `devium-revamp` into `main`.
3. Optional: add GitHub Actions CI separately if checks need enforcement on GitHub.

## Known issues and remaining cleanup

- `src/content/devlogs/2026/04/24.mdx` has body text saying `24 April, 2024`, while its path is under `2026/04`. Do not invent or rewrite content; preserve the body and derive metadata from the path unless the user decides otherwise.
- `devium-revamp` is pushed to `origin/devium-revamp` at `e18e473` (24 commits ahead of `main`); `main` is still the live site until launch day.
- Root `src/content/devlogs/meta.json` now lists `["2027", "2026"]` (newest-first) while `2027/` does not exist yet; the build passes and `2027` will appear above `2026` once its folder and `index.mdx` are added.
- Pre-existing `npm audit` warnings remain untouched.
- User confirmed the command palette, revised TOC, scroll highlighting, restored rail pattern, anchor gap, and corrected images in the browser; HTML-level checks cover links, heading IDs, heading counts, styling, code blocks, triggers, and search API output.

## Verification checklist

Run and record after relevant phases:

- `npm run build`
- `npm run format:check`
- `npm run lint`
- `npm run typecheck`
- `/api/og` and per-article OG/Twitter meta tags
- `/`
- `/learn`
- `/devlogs`
- `/learn/Roadmaps/Web-Development/intro`
- `/learn/Roadmaps/Web-Development/roadmap`
- `/devlogs/2026`
- `/devlogs/2026/02`
- `/devlogs/2026/02/21`
- `/devlogs/2026/08`
- `/api/search?query=docker`
- `/sitemap.xml`
- Search from both sections
- Draft visibility in development vs production
- TOC anchors and active state
- Existing image imports and code highlighting
