# Project Context

## Overview and purpose

Devium is an open-source developer learning and content platform built around the idea:

> Learn by building, documenting, and sharing.

It combines:

- **Devlogs**: chronological developer journals documenting progress, experiments, blockers, solutions, and reflections.
- **Learn**: structured educational content such as roadmaps and guides.
- **Devium Builds**: an external builds site linked from the navbar.

The project is already live. Preserve existing functionality and public URLs unless the user explicitly asks otherwise.

## Tech stack

Current stack:

- Next.js `16.1.1` App Router
- React `19.2.3`
- TypeScript `5.9.x`
- Tailwind CSS `4`
- `@tailwindcss/typography`
- Headless Fumadocs: `fumadocs-mdx` + `fumadocs-core`; no `fumadocs-ui`
- `zod` for frontmatter validation
- `@types/mdx`
- `rehype-pretty-code` + `shiki` using the `one-dark-pro` theme
- `lucide-react` and `react-icons` for icons
- Vercel Analytics
- ESLint `9`, Prettier `3`, `eslint-config-prettier`, and Husky `9`

Legacy MDX packages (`@next/mdx`, `@mdx-js/loader`, and `@mdx-js/react`) were removed in Phase 8 after the migration was verified. The root `README.md` contains the public content authoring guide; `docs/ARCHITECTURE.md` contains the detailed content pipeline rules.

## Project structure

```text
src/
  app/
    layout.tsx                     Root layout: Banner, Navbar, Footer, Analytics
    page.tsx                       Home page
    globals.css                    Tailwind import and global animations
    sitemap.ts                     Source-backed sitemap for Learn and Devlogs
    robots.ts
    devlogs/
      page.tsx                     Devlogs landing page
      layout.tsx                   Devlogs shell + sidebar
      [...slug]/page.tsx           Source-backed Devlogs year/month/date route
    learn/
      page.tsx                     Learn landing page
      layout.tsx                   Learn shell + sidebar
      [...slug]/page.tsx           Source-backed Learn article route
      [...slug]/loading.tsx
    api/search/route.ts            Headless Fumadocs search endpoint
    api/og/route.tsx               Dynamic OG/Twitter share image endpoint
  components/
    Navbar.tsx                     Sticky navbar; fetches GitHub stars
    NavLinks.tsx                   Desktop/mobile navigation links
    Banner.tsx
    Footer.tsx
    CopyButton.tsx
    Devlogs/SideBar.tsx            Existing Devlogs sidebar UI
    Learn/Sidebar.tsx              Existing Learn sidebar UI
    Devlogs/DevlogsPageTransition.tsx
    Learn/LearnPageTransition.tsx
    home-layout/                   Home page sections
    Search/SearchPalette.tsx       Headless search palette
    TableOfContents.tsx            Headless article TOC
  content/
    devlogs/                       MDX content in year/month/date structure
    learn/                         MDX content in nested roadmap structure
  lib/
    content/                       Fumadocs source, navigation, TOC, types
    og.tsx                         Shared 1200x630 share-card renderer
  mdx-components.tsx               Existing custom MDX component styling
source.config.ts                   Fumadocs config
next.config.mjs                    ESM Next config with createMDX()
docs/                              Permanent project handoff documentation
```

## Coding conventions and constraints

- Follow the existing structure and naming where possible.
- Keep components readable and maintainable.
- Do not introduce dependencies unless genuinely needed.
- Preserve existing content bodies; frontmatter is being added, not rewritten prose.
- Keep all public URLs and their casing unchanged:
  - `/devlogs/2026/02/21`
  - `/learn/Roadmaps/Web-Development/intro`
- Do not add Fumadocs UI, Fumadocs CSS, or a Fumadocs layout wrapper.
- Existing Devium UI components must remain visually and behaviorally intact.
- Existing MDX imports must keep working:
  - `next/link`
  - `next/image`
  - local image imports from `public/`
- Keep the existing dark palette: black/zinc surfaces, light zinc text, subtle borders.
- Keep the current sticky navbar, banner, footer, mobile sidebars, and page transitions.
- Do not modify secrets, environment variables, or deployment settings unless explicitly asked.
- Do not discard or overwrite untracked user files such as `.agents/`, `AGENTS.md`, or `skills-lock.json`.
- Prettier owns formatting; ESLint owns code rules; `eslint-config-prettier/flat` disables conflicting ESLint rules.
- Never format `src/content/**` or `docs/updates/**`; published article bodies and historical logs stay untouched.
- Husky's `pre-commit` hook checks `format:check`, `lint`, and `typecheck`. It is a local guard, not CI.
- Share images are generated dynamically from frontmatter via `/api/og`; never add static per-article OG image files or broken `/og-image.png` references.

## Key architectural decisions

These decisions are settled and should not be revisited without a new user request:

1. **Use headless Fumadocs.** Only `fumadocs-core` and `fumadocs-mdx`. No `fumadocs-ui`.
2. **One content collection rooted at `src/content`.** This gives one loader, one page tree, and one search index.
3. **Keep existing URL structures and casing.** No URL changes or redirects.
4. **Use `[...slug]` routes, not Fumadocs' optional `[[...slug]]`,** so `/learn/page.tsx` and `/devlogs/page.tsx` landing pages remain untouched.
5. **Keep existing sidebar components.** Fumadocs data is adapted into the current `DevlogsTree` and `LearnNode[]` shapes.
6. **Draft content is visible in development and excluded in production.** Filtering happens before routes, sidebars, search, and sitemap consume the source.
7. **Search is one navbar command palette** indexing both `learn` and `devlogs`.
8. **TOC is implemented now** using Fumadocs `page.data.toc`, rendered with Devium styling.
9. **Migration is incremental.** Learn is migrated before Devlogs, and legacy code is removed only after verification.
10. **No visual redesign.** Sidebar “redesign” means better data (titles, ordering, active state), not replacement of existing UI.

## Current branch

`devium-revamp`, containing the 10 headless Fumadocs migration commits, the Husky + Prettier tooling merged from `chore/husky-prettier` in `ff84357`, and dynamic OG images merged from `feat/dynamic-og-images` in `128a4a1` (21 commits ahead of `main`). `origin/devium-revamp` is still at `e699556`; the subsequent commits have not been pushed. `main` remains the live site; `devium-revamp` is scheduled to merge into `main` on launch day.
