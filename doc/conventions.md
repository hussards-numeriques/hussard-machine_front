# Conventions — Code patterns and rules

## TypeScript

- Strict mode enabled — no `any`, anywhere
- Interfaces preferred over `type` for data objects
- Shared types in `src/types.ts`, service-local types in the service file
- Component props are declared as a local `interface` in the component file
- Domain enums (grades, levels, WS message types) are string-literal unions; lookups use `Record<Union, string>` so the compiler flags missing entries (see `src/lib/grades.ts`)

## Internationalization

- Every user-visible string goes through `t()`; no French literal in components (see [i18n.md](i18n.md))
- Add the key to `locales/fr.ts` first, then the 5 other locales (`tsc` enforces it)

## Server state & data fetching

- REST data goes through TanStack Query (`useQuery`/`useMutation`); query hooks live in `src/hooks/` (e.g. `useGameConfig`, `usePlayerProfile`). The `QueryClient` is created in `App.tsx` (HTTP errors are not retried)
- The real-time game flow stays on `GameClient` + `GameContext` (WebSocket push, not request/response)
- API/WS base URLs are resolved only by `src/services/apiConfig.ts`; every endpoint is defined in a `src/services/` module — components never call `fetch` or build URLs
- Every payload entering the app (HTTP responses, WS messages) is validated with a zod schema in the service layer; components consume already-validated types
- Component tests that render query hooks use `renderWithQueryClient` from `src/test-utils.tsx`

## React components

- Functional only, with hooks
- Named exports (no `export default` for components)
- Custom hooks (`useGame`, `useAuth`, etc.) throw an error if used outside their Provider

## Port / adapter pattern

Used for abstractions with multiple possible implementations:

```
feature/
├── port.ts     ← TypeScript interface (contract)
├── adapter.ts  ← implementation selection logic
├── index.ts    ← exports the resolved instance/component
├── ImplA.tsx
└── ImplB.tsx
```

Existing examples: `AnswerInput/`, `services/digit-recognition/`

Use whenever there are multiple implementations or the implementation may change (device, feature flag, test).

## Styles (Tailwind CSS)

- Utility classes only, no custom CSS except `index.css`
- `cn()` utility (clsx + tailwind-merge) for conditional classes:
  ```typescript
  import { cn } from '../lib/utils';
  cn('base-class', condition && 'conditional-class', className);
  ```
- Project colors defined in `tailwind.config.js`: `primary`, `primary-dark`, `primary-light`, `secondary`, `canvas`
- Page background lives on `body` (`index.css`): `canvas` tint plus a faint squared-paper grid. Layouts and views stay transparent; use `from-canvas` when a fixed bar must fade into the page
- `shadow-lg` / `shadow-xl` are overridden in `tailwind.config.js` with an indigo-tinted shadow: use them as usual
- One loud colour per screen: `Button` `primary` (indigo) for the main action, `secondary` (white key with a slate lip) for everything else. Amber (`secondary` colour) is an accent (time bar, streak, podium gold), never a button fill
- No emoji in the UI (they render differently on iOS, Android and Windows): use `UiIcon` / `RankMedal` from `src/components/UiIcon.tsx` (flat 24×24 SVG in the mascot palette, sized with `text-*`), and add a new entry to its `ICONS` map when one is missing. The crown (`SupporterCrown`) means « subscriber » only; a winner gets the trophy
- Immersive brand moments (home hero, launch countdown) use `bg-gradient-to-b from-primary to-indigo-500` with white text and `<Mascot bare />`; working surfaces (question, forms, lists) stay white cards on the page background
- No Tailwind UI components or third-party CSS library, no shared `Card`/page-layout component — each page repeats the utility classes below

### Page card patterns

Two recurring patterns for full-page content, picked by content length:

- **Long content** (sections, multiple paragraphs) — e.g. `ProgressionPage`, `LegalNoticePage`, `PrivacyPolicyPage`:
  - Wrapper: `min-h-screen p-4 pt-20 max-w-2xl mx-auto space-y-6`
  - Card: `bg-white rounded-3xl shadow-lg border-2 border-slate-100 p-8 space-y-6`
  - Sections: `space-y-3`, left-aligned
- **Short content** (single message, form, error/loading state) — e.g. `TermsPage`, `ProfilePage` error/loading states:
  - Wrapper: `min-h-screen flex items-center justify-center p-4`
  - Card: `max-w-md w-full bg-white rounded-3xl shadow-xl border-2 border-slate-100 p-8 text-center space-y-4`

Shared typography across both patterns:

- Title: `text-3xl font-black text-primary-dark`
- Section heading: `text-xl font-black text-slate-700`
- Body text: `text-slate-600 text-sm leading-relaxed`
- Back link: `text-sm font-bold text-slate-400 hover:text-primary transition-colors`

## Comments

No comments in code. If logic needs explanation, extract it into a well-named function or component.

Tolerated exception: linter directives (`// eslint-disable-next-line`).

## Tests

Framework: Vitest + @testing-library/react

- Test files: `*.spec.ts` or `*.spec.tsx` next to the tested file
- `src/test-setup.ts` imports `@testing-library/jest-dom` for DOM matchers
- `src/test.spec.ts`: global smoke test
- Component tests with media queries use `vi.stubGlobal` to mock `matchMedia`

## Pre-commit validation

```bash
npm run lint         # ESLint
npx prettier --check .
npx tsc --noEmit     # type checking
npm run test         # Vitest
```

Or in one command: `./scripts/validate.sh`

The Husky pre-commit hook runs this validation automatically.

## Environment variables

All env variables must be prefixed with `VITE_` to be accessible in code via `import.meta.env.VITE_XXX`.

## Dev commands

```bash
npm install          # install dependencies
npm run dev          # development server (Vite)
npm run build        # production build
npm run test         # tests in run mode (non-interactive)
```

## Backend ids and texts

The back sends no user-facing text, only ids, enum keys and error codes. Every French label
lives in `src/lib/labels.ts` as a `Record<Id, string>` (no i18n library). REST errors are
built with `apiErrorFrom(response, context)` (`src/services/http.ts`), which exposes the
`{"detail": CODE}` code as `ApiError.code`; `resolveApiErrorMessage` turns it into French.
Numbers are formatted with `Intl.NumberFormat('fr-FR')` (`src/lib/mathFormat.ts`, `src/lib/money.ts`).
