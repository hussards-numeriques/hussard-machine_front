# Architecture — Calc Rush Frontend

## Tech stack

| Tool             | Version | Role                          |
| ---------------- | ------- | ----------------------------- |
| React            | 19      | UI                            |
| TypeScript       | ~5.9    | strict typing                 |
| Vite             | 7       | bundler / dev server          |
| Tailwind CSS     | 3       | utility styles                |
| React Router DOM | 7       | SPA routing                   |
| onnxruntime-web  | 1       | handwritten digit recognition |
| Vitest           | 4       | unit tests                    |
| Husky            | 9       | git hooks (pre-commit)        |

## Environment variables

| Variable               | Default value           | Usage                                                                                              |
| ---------------------- | ----------------------- | -------------------------------------------------------------------------------------------------- |
| `VITE_API_URL`         | _(same origin)_         | Base URL for backend API + WebSocket                                                               |
| `VITE_FASTAUTH_URL`    | `http://localhost:8000` | URL of the authentication service                                                                  |
| `VITE_SENTRY_DSN`      | _(empty)_               | Sentry error reporting; empty → off                                                                |
| `VITE_POSTHOG_KEY`     | _(empty)_               | PostHog analytics; empty → off (`VITE_POSTHOG_HOST` overrides the host)                            |
| `VITE_IOS_APP_URL`     | _(empty)_               | App Store listing shown on `/app`; empty → « Bientôt disponible » (see [install.md](install.md))   |
| `VITE_ANDROID_APP_URL` | _(empty)_               | Google Play listing shown on `/app`; empty → « Bientôt disponible » (see [install.md](install.md)) |

In production, `VITE_API_URL` and `VITE_FASTAUTH_URL` point to the deployed backends.
In development without `.env`, REST/WS calls use the page origin (Vite proxy).

## Folder map

| Path                 | Contents                                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------------------- |
| `src/App.tsx`        | Root router and `QueryClientProvider`                                                                      |
| `src/types.ts`       | Shared types                                                                                               |
| `src/layouts/`       | `AppLayout` (auth, header, footer), `GameLayout` (game only)                                               |
| `src/pages/`         | One component per route (see [routing.md](routing.md))                                                     |
| `src/views/`         | The three in-game views rendered by `GamePage`: `LobbyView`, `GameView`, `PodiumView`                      |
| `src/components/`    | Reusable UI; feature subfolders (`AnswerInput`, `QuestionPrompt`, `practice`, `quests`, `subscription`, …) |
| `src/contexts/`      | Auth, Game and Streak: context, provider and `useX` hook for each                                          |
| `src/hooks/`         | TanStack Query hooks (`useSubscription`, `useQuests`, …) and UI hooks (`useCountdown`, `useSound`, …)      |
| `src/services/`      | HTTP and WebSocket clients, zod schemas; port/adapter subfolders for features                              |
| `src/services/*.ts`  | `apiConfig` (base URLs), `http` (`ApiError`), `AuthClient`, `GameClient`, `gameSchemas`                    |
| `src/lib/`           | Pure functions with unit tests (grades, labels, math format, pricing, SEO, …)                              |
| `src/i18n/`          | i18next setup and the 6 locales (see [i18n.md](i18n.md))                                                   |
| `src/test-utils.tsx` | `renderWithQueryClient` for component tests                                                                |
| `public/`            | Static files (icons, manifest, robots, sitemap)                                                            |
| `mobileandroid/`     | Native Android project (see [mobile.md](mobile.md))                                                        |

## Main data flow

```
main.tsx
  └── App.tsx (QueryClientProvider > BrowserRouter)
        ├── AppLayout (AuthProvider > GameProvider > Header)
        │     ├── HomePage      → client.createLobby() / createQuickGame() → navigate(/game/:id)
        │     ├── ProfilePage   → usePlayerProfile() / useGameConfig() (TanStack Query)
        │     └── ...
        └── GameLayout (GameProvider)
              └── GamePage      → client.connect(gameId) via WebSocket
                    ├── LobbyView    (game.state = WAITING | COUNTDOWN)
                    ├── GameView     (game.state = IN_PROGRESS)
                    └── PodiumView   (game.state = FINISHED)
```
