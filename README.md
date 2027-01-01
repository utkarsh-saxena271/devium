# Devium

Devium is an open-source developer learning and content platform built around one idea:

> Learn by building, documenting, and sharing.

It combines chronological **devlogs** with structured **Learn** guides and roadmaps. The project is already live; public URLs and their casing are treated as stable.

Live site: <https://devium.utkrsh.online>

## What is in the project

### Devlogs

Development journals organized by year, month, and date:

- `/devlogs`
- `/devlogs/2026`
- `/devlogs/2026/02`
- `/devlogs/2026/02/21`

Each entry records what was built, what was learned, blockers, solutions, and reflections.

### Learn

Structured educational content such as roadmaps and guides:

- `/learn`
- `/learn/Roadmaps/Web-Development/intro`
- `/learn/Roadmaps/Web-Development/roadmap`

Nested folders become both sidebar folders and URL segments. Keep their casing exactly as written.

### Shared features

- One navbar command-palette search across Devlogs and Learn (`Cmd/Ctrl + K`)
- Dynamic Open Graph / Twitter share cards per page, generated from frontmatter
- Source-backed sidebars, metadata, table of contents, and sitemap
- Draft previewing in development; drafts are hidden in production
- Existing dark Devium UI with no Fumadocs UI components or stylesheet

## Tech stack

- Next.js `16.1.1` App Router
- React `19.2.3`
- TypeScript `5.9.x`
- Tailwind CSS `4` and `@tailwindcss/typography`
- Headless Fumadocs: `fumadocs-mdx` + `fumadocs-core` — **no** `fumadocs-ui`
- `zod` frontmatter validation
- `rehype-pretty-code` + `shiki` with the `one-dark-pro` theme
- `lucide-react` and `react-icons`
- Vercel Analytics
- ESLint `9`, Prettier `3`, `eslint-config-prettier`, and Husky `9`

## Run locally

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

Other commands:

```bash
npm run build        # production build
npm start            # serve a production build
npm run lint         # ESLint
npm run typecheck    # TypeScript check
npm run format       # format files with Prettier
npm run format:check # verify formatting without writing
```

`npm install` runs `fumadocs-mdx postinstall`, which generates the `.source/` files used by the app, and `prepare`, which installs the local Husky git hook. Both generated output and `.husky/_/` are ignored by Git.

## Project structure

```text
src/
  app/
    page.tsx                  Home page
    layout.tsx                Global shell: banner, navbar, footer, analytics
    devlogs/                  Devlogs landing page + [...slug] article route
    learn/                    Learn landing page + [...slug] article route
    api/search/route.ts       Fumadocs search endpoint
    api/og/route.tsx          Dynamic OG/Twitter image endpoint
    sitemap.ts                Source-backed sitemap
  components/
    Devlogs/SideBar.tsx       Devlogs sidebar UI
    Learn/Sidebar.tsx         Learn sidebar UI
    Search/SearchPalette.tsx  Command palette
    TableOfContents.tsx       Article TOC
  content/
    devlogs/                  Devlog MDX files
    learn/                    Learn MDX files
  lib/content/
    source.ts                 Fumadocs loader + draft filtering
    navigation.ts             Adapters for the existing sidebars
    toc.ts                    Heading filter for the TOC
    types.ts                  Section constants and shared types
  lib/og.tsx                  Shared 1200x630 share-card renderer
  mdx-components.tsx          Devium's MDX component styling
source.config.ts              Content collection, schema, and MDX options
next.config.mjs               Next.js + createMDX() wrapper
docs/                         Detailed project and agent handoff docs
```

## Content format

All content lives in `src/content/`. The first folder is the section: `learn` or `devlogs`. The file path becomes the public URL, including casing.

```text
src/content/learn/Roadmaps/Web-Development/intro.mdx
  -> /learn/Roadmaps/Web-Development/intro

src/content/devlogs/2026/02/21.mdx
  -> /devlogs/2026/02/21
```

Do not rename folders or files only for styling reasons; that changes public URLs.

### Devlogs folder convention

Use zero-padded months and days, and give each year/month folder an `index.mdx` page:

```text
src/content/devlogs/
  meta.json
  2026/
    index.mdx          # /devlogs/2026
    meta.json
    02/
      index.mdx        # /devlogs/2026/02
      meta.json
      21.mdx           # /devlogs/2026/02/21
```

`meta.json` controls sidebar ordering. The current convention is:

```json
{
  "title": "February 2026",
  "pages": ["index", "..."]
}
```

`index` first keeps the year/month overview above the entries; `...` keeps the remaining pages in their normal order.

The root `src/content/devlogs/meta.json` lists only the year folders:

```json
{
  "title": "Devlogs",
  "pages": ["2027", "2026"]
}
```

Years are ordered newest-first by that `pages` array. When adding a new year, add its folder, `index.mdx`, and `meta.json`, then prepend the year to the root `pages` array.

### Frontmatter

Every MDX file must start with a YAML frontmatter block:

```mdx
---
title: "21 February, 2026"
description: "Docker layers, networks and volumes, compiler design basics, and stacks."
date: "2026-02-21"
tags: ["devlog"]
draft: false
---
```

| Field         | Required | Meaning                                                                                                                     |
| ------------- | -------- | --------------------------------------------------------------------------------------------------------------------------- |
| `title`       | Yes      | Page/sidebar label and metadata title. Must be a non-empty string.                                                          |
| `description` | Yes      | Used for SEO metadata and search results. Must be a non-empty string.                                                       |
| `date`        | No       | `YYYY-MM-DD`. Include it on devlog date pages. It drives the formatted Devlog metadata title and Open Graph published time. |
| `tags`        | No       | Array of strings. Used as metadata keywords.                                                                                |
| `updatedAt`   | No       | Accepted by the schema. Not currently rendered anywhere.                                                                    |
| `draft`       | No       | `true` keeps the page visible in development but removes it from production routes, sidebars, search, and sitemap.          |

The schema is defined in `source.config.ts`. A missing `title`/`description` or a malformed `date` fails the build.

### Writing the MDX body

After frontmatter, write normal Markdown and MDX. Devium provides styled `h1`–`h4`, paragraphs, lists, code blocks, `Link`, and `Image` components.

````mdx
---
title: "Example guide"
description: "A short example of the supported MDX syntax."
tags: ["learn", "example"]
---

## A heading

Some text with a <Link href="/learn">link back to Learn</Link>.

```bash
npm run dev
```

import screenshot from "../../../../../public/example/screenshot.png";

<Image
  src={screenshot}
  alt="Description of the screenshot"
  className="h-auto max-w-full object-contain"
/>
````

Authoring rules:

- Use Markdown headings for structure. They automatically receive IDs and feed the on-page TOC.
- Learn TOC entries use `h2`/`h3`; Devlogs also include `h1` so date-only entries still have a TOC.
- Code fences use `rehype-pretty-code` with One Dark Pro and get a copy button.
- `<Link>` and `<Image>` are available globally. Direct `next/link` and `next/image` imports also keep working.
- Local images can be imported from `public/` using a relative path from the MDX file.
- Keep images at their natural aspect ratio: `h-auto max-w-full object-contain`. Avoid fixed heights and `object-cover`.
- Add `draft: true` while writing, preview with `npm run dev`, then remove it or set it to `false` before publishing.

Content is compiled at build time. New or edited pages appear after a rebuild/redeploy; there is no hourly content ISR.

## How content flows through the app

1. `source.config.ts` defines one Fumadocs collection rooted at `src/content` and validates frontmatter with `zod`.
2. `fumadocs-mdx` generates `.source/` during install, development, and build.
3. `src/lib/content/source.ts` creates one loader for both sections. In production, it removes `draft: true` pages before any consumer sees the source.
4. `/learn/[...slug]` and `/devlogs/[...slug]` generate their routes from the source, look up each page, render `page.data.body` with Devium's MDX components, and build metadata from frontmatter. Unknown URLs return a real 404.
5. The section layouts convert Fumadocs page-tree data into the existing sidebar shapes, so the sidebar markup and behavior stay unchanged.
6. `/api/search` uses the same filtered source, and the navbar palette queries it for results from both sections.
7. The TOC uses the heading data Fumadocs generates from the MDX body.
8. `src/app/sitemap.ts` uses the filtered source, so drafts and fake `/index` URLs are never emitted.
9. `src/app/api/og/route.tsx` renders a 1200×630 PNG from the same source using frontmatter title, description, and date; metadata points `og:image` and `twitter:image` at `/api/og?section=...&slug=...` (or plain `/api/og` for site-wide pages).

## Share images (Open Graph)

Every page gets a dynamic 1200×630 PNG for link previews on X, Discord, LinkedIn, and other platforms.

- `src/lib/og.tsx` renders the card with `ImageResponse` from `next/og` using Devium's black/zinc palette.
- `src/app/api/og/route.tsx` reads `section` and `slug` query parameters, looks up the page through the same filtered Fumadocs loader, and renders its frontmatter title, description, section badge, and formatted date.
- `src/app/layout.tsx` sets `/api/og` as the site-wide default; Learn and Devlogs `generateMetadata()` point to `/api/og?section=learn|devlogs&slug=...` for each article.
- No per-article image files or manual metadata edits are needed. New content gets a card automatically after a rebuild/redeploy.

Check locally with `npm run dev` or `npm run build && npm start`, then open `/api/og`, `/api/og?section=learn&slug=Roadmaps/Web-Development/roadmap`, or `/api/og?section=devlogs&slug=2026/02/21`.

## Formatting and pre-commit hooks

Prettier formats code, configs, `README.md`, and `docs/*.md` with the settings in `.prettierrc.json`.

`.prettierignore` intentionally excludes:

- `src/content/**` — published MDX article bodies
- `docs/updates/**` — historical work logs
- generated output: `.next/`, `.source/`, `out/`, `build/`, `coverage/`, `.vercel/`, `node_modules/`, `next-env.d.ts`
- `package-lock.json` and `public/`
- gitignored local runtime hooks under `.github/modernize/`

`eslint-config-prettier/flat` is the last entry in `eslint.config.mjs` so ESLint does not fight Prettier. There is no `eslint-plugin-prettier` or `lint-staged`.

Husky installs a local `pre-commit` hook through `prepare: "husky || true"`. Every commit runs:

```bash
npm run format:check
npm run lint
npm run typecheck
```

A production build is intentionally not part of the hook. Husky only runs locally; GitHub and Vercel do not enforce these checks unless CI is added later.

## Contributing

Contributions are welcome: fixes, UI improvements, new Learn content, devlogs, and documentation.

When adding content:

1. Create the MDX file in the correct section/folder.
2. Add complete frontmatter.
3. Keep existing URLs and casing stable.
4. Run `npm run format:check`, `npm run lint`, `npm run typecheck`, and `npm run build`.
5. For AI agents, follow `AGENTS.md` and `docs/README.md`; work logs go in `docs/updates/YYYY-MM-DD.md`.

For architecture, decisions, roadmap, and handoff details, start with [`docs/README.md`](docs/README.md).

## Author

Built by Utkarsh.

- X/Twitter: [@404not_utkarsh](https://x.com/404not_utkarsh)

## License

MIT License
