# CLAUDE.md - calc-rush_front

Frontend of Calc Rush, a multiplayer mental math training game.
React 19, TypeScript, Vite, Tailwind CSS. The same code ships to the web (Vercel) and Android (Capacitor).

## Documentation map

@doc/index.md

## Commands

- Install dependencies: `npm install`
- Run dev server: `npm run dev`
- Build: `npm run build`
- Lint: `npm run lint`
- Format: `npx prettier --write <files>` (check: `npx prettier --check .`)
- Type check: `npx tsc -b`
- Test: `npm run test` (one file: `npx vitest run src/lib/practice.spec.ts`)
- All checks: `./scripts/validate.sh`

## Code Style Rules

Patterns with examples (port/adapter, page cards, colors, tests): [doc/conventions.md](doc/conventions.md). Read it before writing a component or a page.

### Comments

- Code must be self-documenting. No comments except linter directives.
- If you need to explain code, extract it into a well-named function or component instead.

### TypeScript

- Strict TypeScript - no `any` types.
- Functional components with hooks, named exports; import hooks directly: `import { useState } from 'react'`.
- Model mutually exclusive situations as discriminated unions so that impossible states are unrepresentable. Reserve optional/nullable fields for data the backend can genuinely omit in every state.
- Type domain enums (grades, levels, WS message types) as string-literal unions; use `Record<Grade, string>` lookups so the compiler flags missing entries.

### State & data (React)

- Derive values during render whenever they can be computed from existing props/state (sorted lists, current question, flags). Reserve `useState` for state the user directly mutates (inputs, toggles, UI mode).
- Reserve `useEffect` for synchronizing with external systems: WebSocket, timers, browser APIs. Every effect that opens a resource returns a cleanup that closes it.
- Fetch REST data with TanStack Query (`useQuery`/`useMutation`), never in a hand-written effect. Keep the real-time game flow on `GameClient` + `GameContext` (WebSocket push, not request/response).
- Validate every payload entering the app (HTTP responses, WS messages) with a zod schema inside the service layer; components consume already-validated types.

### Components

- One component per screen state; the parent orchestrates with a switch or early returns (see `GamePage`). Extract a sub-component as soon as JSX would need a nested ternary.
- Views and pages receive display-ready data via props/hooks; network calls and business rules live in `services/` and `lib/`.
- Extract pure logic (XP/grade math, formatting, sorting) into `lib/` functions with unit tests.
- Declare domain constants (grade labels, level labels, grade styles) in a single shared module imported everywhere.

### Services & boundaries

- The API base URL is resolved only in `src/services/apiConfig.ts`; every endpoint is defined in a `services/` module. Components call services, never `fetch` directly or build URLs.
- Type WS messages as a discriminated union on `type`, validated with zod at the boundary in `GameClient`.
- Surface errors through returned state (query error, context error field); keep the console for the dev server only.

### UI copy

- Every user-visible string is an i18n key in all 6 locales ([doc/i18n.md](doc/i18n.md)).
- Keep labels and buttons to a few words, written for the player's benefit (never "help the developer"). Details can sit behind an ⓘ toggle, except on an offer page like `/subscription`, where the perks must be readable without a click.
- No emoji and no decorative icons in the UI: use `UiIcon`.
- Parental gate questions stay very easy general knowledge that any adult can answer, never arithmetic. This is a product decision: do not harden them.

## API contract with the back

The contract lives in the `hussard-machine_back` repo (`../back` in the local workspace): `docs/api-reference.md` and `docs/i18n-api-contract.md`. Until the public launch there are no users: change both sides in the same task, without transitional fields.

## Validation

`./scripts/validate.sh` must pass before committing (the Husky pre-commit hook runs the same checks).

## Documentation upkeep

Update `doc/` in the same commit as the code. `doc/` is the committed documentation; `docs/` is gitignored and holds local specs and plans. Cite stable symbols or file names, never line numbers.

## Before push

For a behaviour change (docs-only commits skip this):

1. New or changed public page: update `public/sitemap.xml` and the page titles, see [doc/seo.md](doc/seo.md). Index useful public content by default; leave out only login-gated pages and the hidden `/vip`.
2. Add an entry in `CHANGELOG.md` under `## [Unreleased]` (create that heading if missing), in English.
3. Bump with `npm version patch|minor|major`, then immediately rename `## [Unreleased]` to `## [x.y.z] - YYYY-MM-DD` (today's date, new `package.json` version). Never leave `[Unreleased]` behind a version bump.
