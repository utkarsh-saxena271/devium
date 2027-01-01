# AGENTS.md

## About Devium

Devium is an open-source developer learning and content platform.

- The project is already live. Preserve existing functionality where possible.
- The project is frontend-focused.
- `/devlogs` contains development logs organized by date.
- `/learn` contains learning guides and articles.
- Content is file-based and uses MDX.
- The project is open source. Keep changes understandable and maintainable.

## Required project docs

Before starting any task, read `docs/README.md` and follow its mandatory agent workflow.

Use `docs/ROADMAP.md`, `docs/ARCHITECTURE.md`, `docs/CHANGELOG.md`, and the latest file in `docs/updates/` as the source of truth for current state and next steps.

All work-session logs must be written to `docs/updates/YYYY-MM-DD.md`. Never overwrite historical logs.

The `CLAUDE.md`, `.cursor/rules/devium-workflow.mdc`, and `.github/copilot-instructions.md` compatibility files intentionally point back to these docs. Keep the rules in `docs/README.md` as the single source of truth.

## Before Making Changes

1. Inspect the relevant parts of the codebase before editing.
2. Understand the existing architecture, conventions, and content system.
3. Reuse existing components and patterns where appropriate.
4. If the task is unclear, ask for clarification before proceeding.

## Architecture

- Architecture changes are allowed when the task asks for them.
- Before making significant architectural changes, inspect the current architecture and briefly explain the proposed approach.
- Make architecture decisions based on the project's actual needs, not unnecessary complexity.
- Prefer simple, maintainable solutions over overengineering.
- Avoid unrelated rewrites or changes outside the scope of the task.
- Keep existing functionality working unless the task explicitly requires changing it.
- Update relevant code and documentation when architecture changes affect them.

## Development Rules

- Make focused, deliberate changes.
- Don't introduce new dependencies unless they're genuinely needed.
- Follow existing coding conventions unless improving them is part of the task.
- Keep components readable and maintainable.
- Avoid unnecessary abstraction and premature optimization.
- Don't add fake content, placeholder features, or pretend functionality.
- Don't modify secrets, environment variables, or deployment settings unless explicitly asked.

## UI and Design

- Use the `frontend-design` skill when working on UI or visual design.
- Follow the existing design direction unless the task asks for a redesign.
- Aim for polished, responsive, accessible interfaces.
- Avoid generic-looking layouts and unnecessary visual effects.
- Consider both mobile and desktop layouts.
- Reuse existing components where appropriate, but don't let outdated components prevent a requested redesign.

## Content and MDX

- Follow the existing file and folder structure for content unless improving it is part of the task.
- Preserve the current MDX rendering and metadata conventions unless intentionally changing them.
- Don't break existing articles or development logs.
- Keep content easy for contributors to create and maintain.
- Consider existing content when changing routes, schemas, or content-loading logic.

## Git and Collaboration

- Don't discard or overwrite the user's existing changes.
- Don't reset, revert, or force-push unless explicitly asked.
- Keep changes organized and easy to review.
- Avoid modifying files unrelated to the task.

## Before Finishing

- Review the changes you made.
- Check for obvious errors, broken routes, and inconsistent UI.
- Run relevant checks available in the project.
- Mention any checks that could not be run.
- Summarize what changed and mention anything that still needs attention.

## General Principle

Understand the project before changing it. Make the requested improvements thoughtfully, keep the implementation maintainable, and avoid unnecessary complexity.
