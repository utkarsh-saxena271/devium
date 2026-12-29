# Architecture

This document records both the **baseline architecture** that existed before the revamp and the **headless Fumadocs architecture** that is now implemented. Status labels distinguish what was originally planned from what is real today.

## Application structure

### Baseline

`src/app/layout.tsx` renders the global shell:

- `Banner`
- `Navbar` (server component that fetches GitHub stars)
- Route children
- `Footer`
- Vercel `Analytics`

The body uses:

```text
min-h-screen flex flex-col
bg-black text-zinc-300 antialiased
```

`NavLinks.tsx` is a client component containing desktop links and a mobile dropdown.

### Target

The global shell remains unchanged except for adding one search palette instance in `Navbar.tsx`; its desktop and mobile triggers share the same dialog. No Fumadocs layout, provider, or stylesheet is introduced.

## Content management architecture

### Baseline

Content is file-based MDX under `src/content/`.

```text
src/content/
  devlogs/
    2026.mdx
    2026/
      01.mdx
      01/29.mdx
      02.mdx
      02/21.mdx
      ...
  learn/
    Roadmaps/
      Web-Development/
        intro.mdx
        roadmap.mdx
```

Current behavior:

- Routes use dynamic `import()` of MDX files.
- Titles are guessed with regexes (`content.match(/title:\s*(.+)/)`), which currently fall back to filenames.
- There is no frontmatter schema or build-time validation.
- There is no draft handling.
- Year, month, and date pages are separate route files.
- Sitemap walks the filesystem directly.

### Target

One Fumadocs collection rooted at `src/content` produces one loader.

```text
source.config.ts
  collection dir: ./src/content
  schema: required title + description; optional date/tags/updatedAt/draft
  mdxOptions: rehype-pretty-code with one-dark-pro

src/lib/content/types.ts
  section constants and the existing sidebar data shapes
src/lib/content/source.ts
  loader({ source: filteredSource, baseUrl: '/' })
  filters draft pages in production
  exposes section pages, params, page lookup, and the loader
src/lib/content/navigation.ts
  getLearnTreeFromSource() -> LearnNode[]
  getDevlogsTreeFromSource() -> DevlogsTree
```

Because slugs are generated from paths:

```text
src/content/learn/Roadmaps/Web-Development/intro.mdx
  -> ['learn', 'Roadmaps', 'Web-Development', 'intro']
  -> /learn/Roadmaps/Web-Development/intro

src/content/devlogs/2026/02/21.mdx
  -> ['devlogs', '2026', '02', '21']
  -> /devlogs/2026/02/21
```

Devlog year and month indexes are converted to `index.mdx` so a folder can have a real index page without duplicate URLs:

```text
src/content/devlogs/2026.mdx                 -> src/content/devlogs/2026/index.mdx
src/content/devlogs/2026/02.mdx              -> src/content/devlogs/2026/02/index.mdx
```

`src/content/devlogs/2026/08/index.mdx` is added because month `08` currently has `30.mdx` but no index page, so its sidebar link currently 404s.

### Current authoring rules

Every MDX file is a page. The first path segment must be `learn` or `devlogs`, and the rest of the path becomes the URL with casing preserved. Devlogs use zero-padded year/month/date segments; year and month folders have an `index.mdx` page so `/devlogs/2026` and `/devlogs/2026/02` resolve without a fake `/index` URL.

`meta.json` files control Fumadocs page-tree ordering. Devlogs use `pages: ["index", "..."]` so the year/month overview appears before the dated entries, and the root `src/content/devlogs/meta.json` lists the year folders explicitly.

Frontmatter is validated by `zod` in `source.config.ts`:

- `title` and `description` are required non-empty strings.
- `date` is optional but must match `YYYY-MM-DD`; date-page devlogs include it so metadata can format the title and Open Graph published time.
- `tags` is an optional string array used as metadata keywords.
- `updatedAt` is accepted by the schema but is not currently rendered.
- `draft: true` keeps a page visible in development and removes it from production routes, sidebars, search, and sitemap.

MDX bodies keep Devium's custom components: styled headings, paragraphs, lists, code blocks with a copy button, `Link`, and `Image`. Direct `next/link` and `next/image` imports and local image imports from `public/` still work. Images must keep their natural aspect ratio with `h-auto max-w-full object-contain`; fixed heights and `object-cover` are not allowed for article images. Fumadocs generates heading IDs and TOC data from Markdown headings, so heading structure is part of the content contract.

Content is compiled during install/development/build. New pages require a rebuild and redeploy; there is no hourly ISR.

## Routing and navigation

### Baseline routes

| Route                            | Implementation                                             |
| -------------------------------- | ---------------------------------------------------------- |
| `/devlogs`                       | `src/app/devlogs/page.tsx` landing page                    |
| `/devlogs/[year]`                | Dynamic import of `src/content/devlogs/[year].mdx`         |
| `/devlogs/[year]/[month]`        | Dynamic import of `src/content/devlogs/[year]/[month].mdx` |
| `/devlogs/[year]/[month]/[date]` | Dynamic import of dated MDX file                           |
| `/learn`                         | `src/app/learn/page.tsx` landing page                      |
| `/learn/[...slug]`               | Dynamic import of nested MDX file                          |

Current dynamic routes use:

- `runtime = "nodejs"`
- `revalidate = 3600`
- `dynamicParams = true`
- Static params capped at 10 devlogs and 20 learn articles

### Target routes

| Route                | Implementation                                                  |
| -------------------- | --------------------------------------------------------------- |
| `/learn`             | Existing landing page, unchanged                                |
| `/learn/[...slug]`   | `source.getPage(['learn', ...slug])`, render `page.data.body`   |
| `/devlogs`           | Existing landing page, unchanged                                |
| `/devlogs/[...slug]` | `source.getPage(['devlogs', ...slug])`, render `page.data.body` |
| `/api/search`        | Fumadocs `createFromSource()` endpoint                          |

Each migrated catch-all route:

- uses section helpers from `src/lib/content/source.ts` instead of filesystem walking,
- uses frontmatter for `generateMetadata()`,
- calls `notFound()` for missing pages,
- pre-renders all source pages for its section,
- passes Devium's existing MDX components into `page.data.body` through `getMDXComponents()`; `providerImportSource` also keeps direct MDX imports styled during the migration,
- drops the old 10/20 caps and legacy `revalidate = 3600`.

The migrated Learn route sets `dynamicParams = false` so only source-generated URLs are routable in production; unknown and draft URLs return a real 404. The `[[...slug]]` convention is still intentionally avoided so the existing `/learn` and `/devlogs` landing pages remain separate.

Status: both `/learn/[...slug]` and `/devlogs/[...slug]` are migrated to the Fumadocs source. The legacy nested Devlogs routes were removed after verification. Both catch-all routes use `dynamicParams = false`, so unknown and draft URLs return a real 404 in production.

## Sidebar architecture

### Baseline

`src/lib/devlogs.ts` builds `DevlogsTree` by walking directories and reading titles from files with regex.

`src/lib/learn.ts` recursively builds `LearnNode[]` from the filesystem.

The visual sidebars are client components:

- `src/components/Devlogs/SideBar.tsx`
- `src/components/Learn/Sidebar.tsx`

They handle:

- desktop sticky sidebar,
- mobile drawer,
- active states,
- expand/collapse behavior,
- custom scrollbar styling.

### Target

Sidebar UI components stay in place. Implemented adapters in `src/lib/content/navigation.ts` convert Fumadocs page-tree data into the existing data shapes:

- `getLearnTreeFromSource()` returns `LearnNode[]`.
- `getDevlogsTreeFromSource()` returns `DevlogsTree`.
- Fumadocs `page` nodes become `LearnFile` or devlog date entries.
- Fumadocs `folder` nodes become Learn folders or devlog year/month groups.
- Page titles come from frontmatter; raw path segments are kept for Learn folder names and devlog year/month labels so the visible sidebar labels do not change.
- Page-tree order is preserved, with a completeness pass over source pages so a valid file is not hidden.
- `meta.json` controls ordering; Devlogs currently keeps the existing ascending year, month, and date order by listing `index` before `...`.

Status: both `src/app/learn/layout.tsx` and `src/app/devlogs/layout.tsx` call source-backed adapters while keeping the same `SideBar` markup and props. The legacy filesystem helpers were removed in Phase 8; both sidebar components now import their types from `@/lib/content/types`.

The intended devlog metadata files:

```text
src/content/devlogs/meta.json
src/content/devlogs/2026/meta.json
src/content/devlogs/2026/01/meta.json
src/content/devlogs/2026/02/meta.json
src/content/devlogs/2026/04/meta.json
src/content/devlogs/2026/05/meta.json
src/content/devlogs/2026/08/meta.json
```

## Search implementation

### Baseline

No content search existed.

### Current implementation

Search is headless and single-index:

```ts
createFromSource(source, { language: "english" });
```

- `src/app/api/search/route.ts` exports the generated `GET` handler on the Node.js runtime.
- One filtered loader contains both `learn` and `devlogs`, so there is one index and one client.
- `useFetchSearch()` from `fumadocs-core/search/client` talks to `/api/search` from a custom Devium-styled palette.
- `src/components/Search/SearchPalette.tsx` renders one dialog instance from `Navbar.tsx`; desktop and mobile triggers open that same dialog.
- No `SearchDialog` or other `fumadocs-ui` component is used.
- Result URLs are already section-prefixed and preserve casing.
- Production draft filtering occurs before the source is handed to search.
- `src/mdx-components.tsx` provides `Image` and `Link` so Fumadocs structured-data generation can process existing MDX references without MDX-local imports.
- Existing `next/image` imports keep working. Image-heavy devlogs use `h-auto max-w-full object-contain` so their original aspect ratios are preserved; fixed/percentage heights with `object-cover` were removed.

Command palette behavior:

- `Cmd/Ctrl + K` toggles the palette.
- `Esc` closes it and returns focus to the desktop trigger.
- Arrow keys move through page, heading, and text results.
- `Enter` opens the selected result with `next/navigation`.
- Result rows link directly to existing URLs and show the section, useful breadcrumbs, and result content.
- Loading, empty, and error states use Devium's existing zinc palette.

## MDX pipeline

### Baseline

`next.config.ts` wraps Next with `@next/mdx` and configures:

```ts
rehypePlugins: [["rehype-pretty-code", { theme: "one-dark-pro" }]];
```

`src/mdx-components.tsx` overrides:

- `h1`–`h4`
- `p`
- `code`
- `pre`
- `ul`
- `li`

It also adds a `CopyButton` to code blocks.

### Target

`next.config.mjs` uses `createMDX()` from `fumadocs-mdx/next`.

`source.config.ts` defines the collection and global MDX options, porting `rehype-pretty-code` with `one-dark-pro`. Fumadocs' default `rehypeCode` is disabled so the existing One Dark Pro output is not double-processed.

A compatibility shim in `next.config.mjs` removes Turbopack `query` conditions generated by `fumadocs-mdx` 15.6.4, because the project's Next.js 16.1.1 cannot parse those conditions. This keeps the app on its existing Next.js version and leaves the MDX rules intact.

Generated files live in `.source/` and are ignored by Git and ESLint. `postinstall` runs `fumadocs-mdx postinstall` so type-checking works after a fresh install.

Existing MDX component styling remains. `src/mdx-components.tsx` now exports a plain `getMDXComponents()` getter and keeps `useMDXComponents` as an alias. Migrated routes pass `getMDXComponents()` to `page.data.body` because Fumadocs v15 no longer injects `mdx-components.tsx` automatically. Heading IDs must remain compatible with Fumadocs TOC anchors. The unused `@next/mdx`, `@mdx-js/loader`, and `@mdx-js/react` packages were removed in Phase 8.

## Table of contents

### Baseline

No table of contents existed.

### Current implementation

Both source-backed article routes pass `page.data.toc` through `getArticleToc()` from `src/lib/content/toc.ts`. Learn keeps h2/h3 headings; Devlogs also includes h1 so date-only devlogs have a usable TOC. `src/components/TableOfContents.tsx` then renders the filtered list with Devium styling:

- sticky right rail inside the existing `max-w-5xl` shell on `xl` screens,
- the original hairline-rail pattern: a `zinc-800` left border, an indented item list, and a brighter active item with a `zinc-300` left rule,
- sidebar-derived colors only: `slate-400` resting text, `zinc-500` label, `zinc-800/60` hover, and `zinc-100` active text; no card panel or pill background,
- active heading tracking through a capture-phase scroll listener, which works with the existing scrollable `<main>`,
- click handling that scrolls the `<main>` container to a 96px offset and pushes the hash URL,
- no Fumadocs UI components,
- visible whenever at least one qualifying heading exists,
- hidden below `xl` so the existing single-column mobile/tablet article layout is unchanged.

`src/mdx-components.tsx` now forwards heading props, including the `id` generated by Fumadocs. Without this, TOC links had no anchor targets and active tracking could not work. Heading components include `scroll-mt-24`, and the TOC click handler uses the same 96px offset, so a clicked heading sits visibly below the navbar with a small gap. Existing URLs and article bodies are unchanged.

## Caching and deployment

Content changes are expected through GitHub push followed by redeploy. Therefore:

- all content pages should be pre-rendered from `source.generateParams()`;
- new MDX files appear through rebuild, not hourly ISR;
- legacy `revalidate = 3600` and `dynamicParams = true` are removed from migrated routes; the Learn route uses `dynamicParams = false`;
- Next 16 `cacheComponents` is not introduced as part of this migration.

## Sitemap and metadata

### Baseline

`src/app/sitemap.ts` scans only devlog date files and returns static plus dated URLs. It misses learn articles and year/month pages.

### Target

Sitemap is generated from the filtered Fumadocs source:

- static home, `/devlogs`, `/learn`
- learn article pages
- devlog year, month, and date pages
- no draft pages in production

Status: both Learn and Devlogs URLs are generated from the filtered source. Devlogs includes year, month, and date pages; Learn includes its article pages. The old `index.mdx` files are no longer emitted as fake URLs, section-root duplicates are filtered out, and entries are sorted by URL.

Article metadata comes from frontmatter instead of path-derived assumptions.

## Open Graph and Twitter share images

Share cards are generated dynamically at 1200×630 with `ImageResponse` from `next/og`; no new dependencies were added.

- `src/lib/og.tsx` provides `renderOgImage({ title, description, section, date })` with Devium's black/zinc palette, a `DEVIUM` wordmark, a section badge, adaptive title sizing, text clamping for long frontmatter, and a domain footer. It uses Satori-compatible inline styles and flexbox only.
- `src/app/api/og/route.tsx` runs on the Node.js runtime, reads `section` and `slug` from the query string, and looks up the page via `getSectionPage()` from the same filtered Fumadocs loader used by routes, search, and sitemap. Devlog date pages use the same `Devlog — <formatted date>` title and formatted `date` line as page metadata. Unknown or draft pages fall back to the default Devium card.
- `src/app/layout.tsx` sets `/api/og` as the site-wide `openGraph.images` and `twitter.images` default, replacing the previously broken `/og-image.png` reference (that file did not exist in `public/`).
- Learn and Devlogs `generateMetadata()` set `openGraph.images` and `twitter.images` to `/api/og?section=learn|devlogs&slug=<encoded slug>`, so every article and Devlog index gets its own card without per-page image files or metadata edits.

File-based `opengraph-image.tsx` / `twitter-image.tsx` routes are intentionally **not** used: Next.js rejects metadata image files inside catch-all `[...slug]` segments (`Catch-all must be the last part of the URL`), and `runtime` cannot be re-exported from another file. A single `/api/og` handler driven by the Fumadocs source keeps one implementation for the home page, landing pages, and all article URLs.

Because content is compiled at build time, each `/api/og?...` URL produces a stable cached PNG; new or edited content appears after rebuild/redeploy.

## Formatting and pre-commit hooks

- Prettier `3` formats code, config, README, and `docs/*.md` using `.prettierrc.json`.
- `.prettierignore` protects `src/content/**`, `docs/updates/**`, generated output (`.next/`, `.source/`, etc.), `public/`, `package-lock.json`, `next-env.d.ts`, and gitignored `.github/modernize/` runtime hooks. Published article bodies and historical logs are never rewritten by the formatter.
- `eslint-config-prettier/flat` is the last entry in `eslint.config.mjs`, disabling ESLint rules that conflict with Prettier. `eslint-plugin-prettier` and `lint-staged` are intentionally not used.
- `npm run format` writes formatting, `npm run format:check` verifies it, and `npm run typecheck` runs `tsc --noEmit`.
- Husky `9` installs hooks on local `npm install` via `prepare: "husky || true"`. The `|| true` guard keeps installs working in environments without `.git`.
- `.husky/pre-commit` runs `npm run format:check`, `npm run lint`, and `npm run typecheck`. It does not run a production build on every commit.
- Husky is a local guard only; there is no GitHub Actions CI workflow in this branch.
