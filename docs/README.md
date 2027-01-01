# Devium Project Documentation

This directory is the **single source of truth** for project context, architecture, decisions, progress, and future work.

It is written for both humans and AI agents. A new agent should be able to read `docs/` and understand:

- what Devium is,
- how the codebase is structured,
- which architectural decisions are already settled,
- what work is in progress,
- what has actually been implemented and verified,
- and what should be done next.

## Reading order

Read these files before starting any task:

1. `docs/README.md` (this file)
2. `docs/PROJECT_CONTEXT.md`
3. `docs/ARCHITECTURE.md`
4. `docs/ROADMAP.md`
5. `docs/CHANGELOG.md`
6. The latest dated file in `docs/updates/` (currently `docs/updates/2027-01-01.md`)

Then inspect the relevant source files. Do not rely on memory from a previous session.

## Documentation map

| File                    | Purpose                                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------------------------- |
| `PROJECT_CONTEXT.md`    | Project overview, stack, structure, conventions, constraints, and key decisions                             |
| `ARCHITECTURE.md`       | Current and target application architecture, including content, routing, sidebars, search, MDX, and caching |
| `ROADMAP.md`            | Planned, in-progress, completed, and pending work, plus known issues                                        |
| `CHANGELOG.md`          | Chronological record of meaningful project changes                                                          |
| `updates/README.md`     | Rules for work-session update logs                                                                          |
| `updates/YYYY-MM-DD.md` | Detailed record of each work session                                                                        |

## Mandatory agent workflow

These rules are permanent project requirements.

1. **Read before acting.** Before starting any task, read the documentation listed in the reading order and the relevant previous update logs.
2. **Plan before changes.** Before modifying files, document the proposed implementation plan in that day's update log.
3. **Update after changes.** After making changes, update `ARCHITECTURE.md`, `ROADMAP.md`, `CHANGELOG.md`, and the update log to reflect what actually happened.
4. **Be truthful.** Never mark planned work as completed unless it was actually implemented and verified.
5. **Keep docs synchronized.** `ARCHITECTURE.md` and `ROADMAP.md` must match the actual codebase.
6. **Preserve decisions.** Record important decisions so future agents do not unnecessarily revisit settled discussions.
7. **Handle interruptions.** If work is interrupted, document the exact current state so another agent can continue.
8. **Never overwrite history.** Never overwrite a historical update log. Append new information or create a new dated file.
9. **Record no-code sessions.** If no code changes were made, explicitly state that in the update log.

## Verification rule

A task is only “completed” after the relevant checks have been run and recorded. Expected checks include:

- `npm run build`
- `npm run format:check`
- `npm run lint`
- `npm run typecheck`
- Manual route checks when routing, navigation, search, or MDX rendering changes

If a check cannot be run, say so explicitly in the update log and `ROADMAP.md`.

## Current initiative

The completed initiative was the **headless Fumadocs content revamp** on branch `devium-revamp` (10 granular commits, pushed to `origin/devium-revamp`, not yet merged into `main`). The root `README.md` is the public-facing quick start and content authoring guide; this directory remains the detailed source of truth for agents.

The active tooling initiative is **Husky + Prettier**, implemented on branch `chore/husky-prettier` in 4 granular commits and merged into `devium-revamp` in `ff84357`. `devium-revamp` is scheduled to merge into `main` on launch day.

The current feature initiative is **dynamic OG / Twitter share images**, implemented on branch `feat/dynamic-og-images` in 4 granular commits and merged into `devium-revamp` in `128a4a1`. It uses a single `/api/og` route backed by the Fumadocs source and a shared `src/lib/og.tsx` renderer. `devium-revamp` is now pushed to `origin/devium-revamp` (24 commits ahead of `main`, tip `e18e473`) and scheduled to merge into `main` on launch day.

Settled constraints from that initiative:

- Use headless Fumadocs only: `fumadocs-core` + `fumadocs-mdx`.
- Do **not** add or use `fumadocs-ui`.
- Preserve the existing Devium design, layouts, sidebars, MDX components, URLs, and URL casing.
- Keep `/devlogs` and `/learn` URLs unchanged, with no redirects.
- Use one search index covering both sections, exposed through a navbar command palette.
- Show drafts in development and exclude them from production.
- Implement a table of contents using Fumadocs TOC data.
- Migrate incrementally and verify each section before removing legacy code.
- Do not remove existing functionality merely to simplify the implementation.
