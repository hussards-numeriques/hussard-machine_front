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
| `VITE_IOS_APP_URL`     | _(empty)_               | App Store listing shown on `/app`; empty → « Bientôt disponible » (see [install.md](install.md))   |
| `VITE_ANDROID_APP_URL` | _(empty)_               | Google Play listing shown on `/app`; empty → « Bientôt disponible » (see [install.md](install.md)) |

In production, `VITE_API_URL` and `VITE_FASTAUTH_URL` point to the deployed backends.
In development without `.env`, REST/WS calls use the page origin (Vite proxy).

## Full file tree

```
calc-rush_front/
├── doc/                              # LLM documentation (this folder)
│   ├── index.md
│   ├── architecture.md
│   ├── auth.md
│   ├── game-flow.md
│   ├── game-views.md
│   ├── answer-input.md
│   ├── player-profile.md
│   ├── routing.md
│   └── conventions.md
├── public/
│   ├── icon.png
│   ├── manifest.json
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   └── validate.sh                   # Runs lint + prettier + tsc + tests
├── src/
│   ├── main.tsx                      # React entry point (ReactDOM.createRoot)
│   ├── App.tsx                       # Root router (BrowserRouter + Routes)
│   ├── index.css                     # Global styles (page background, grade metals)
│   ├── types.ts                      # All shared types/interfaces
│   ├── test-setup.ts                 # Vitest configuration (jest-dom)
│   │
│   ├── layouts/
│   │   ├── AppLayout.tsx             # Standard layout: AuthProvider + GameProvider + Header + Outlet
│   │   └── GameLayout.tsx            # Game layout: GameProvider + Outlet (no Header)
│   │
│   ├── pages/
│   │   ├── HomePage.tsx              # Home: create/join a game
│   │   ├── GamePage.tsx              # Orchestrates the 3 views based on game.state
│   │   ├── ProfilePage.tsx           # Player profile, XP, history
│   │   ├── ProgressionPage.tsx       # Progression & rewards shell: assembles GradeGuide + StreakGuide
│   │   ├── TermsPage.tsx             # Terms of service
│   │   ├── LegalNoticePage.tsx       # Legal notice (editor, hosting, IP)
│   │   └── PrivacyPolicyPage.tsx     # Privacy policy (GDPR, data collected)
│   │
│   ├── views/
│   │   ├── LobbyView.tsx             # Waiting lobby (WAITING / COUNTDOWN)
│   │   ├── GameView.tsx              # Game in progress (IN_PROGRESS)
│   │   └── PodiumView.tsx            # Final results (FINISHED)
│   │
│   ├── components/
│   │   ├── Button.tsx                # Reusable button (variant, size)
│   │   ├── Input.tsx                 # Reusable text field
│   │   ├── Header.tsx                # Fixed header: home pill + player HUD (streak chip, avatar menu)
│   │   ├── Footer.tsx                # Discreet footer (home page only): copyright + legal links
│   │   ├── AuthModal.tsx             # Login / register modal
│   │   ├── CountdownBadge.tsx        # Remaining-seconds badge + tick sound (game and practice)
│   │   ├── grade/
│   │   │   └── GradeGuide.tsx        # Explanatory card: XP, grades, levels (fetches /game/config)
│   │   ├── QuestionPrompt/           # One display component per question prompt type (see game-views.md)
│   │   ├── practice/                 # PracticeSetup / PracticeRun / PracticeResult (see practice.md)
│   │   └── AnswerInput/
│   │       ├── port.ts               # AnswerInputProps interface
│   │       ├── adapter.ts            # Selects KeyboardInput or HandwritingInput by device
│   │       ├── index.ts              # Exports the resolved component via the adapter
│   │       ├── KeyboardInput.tsx     # Keyboard input (desktop)
│   │       ├── HandwritingInput.tsx  # Handwriting input (touch)
│   │       ├── KeyboardInput.spec.tsx
│   │       ├── HandwritingInput.spec.tsx
│   │       └── adapter.spec.ts
│   │
│   ├── contexts/
│   │   ├── AuthContext.ts            # Auth context definition
│   │   ├── AuthProvider.tsx          # Auth provider (hydration, login, logout)
│   │   ├── useAuth.ts                # useAuth() hook
│   │   ├── GameContext.ts            # Game context definition
│   │   ├── GameProvider.tsx          # Game provider (client, state, error)
│   │   └── useGame.ts                # useGame() hook
│   │
│   ├── services/
│   │   ├── apiConfig.ts              # Single source for API/WS base URLs (VITE_API_URL)
│   │   ├── http.ts                   # AuthorizedFetch type + ApiError
│   │   ├── AuthClient.ts             # Auth HTTP client (login, register, refresh token)
│   │   ├── GameClient.ts             # Game WebSocket client (connect, submitAnswer, etc.)
│   │   ├── gameSchemas.ts            # zod schemas for Game + WS server messages
│   │   ├── gameConfig.ts             # GET /game/config (zod-validated)
│   │   ├── profile.ts                # GET /me/details, POST /me/promote, POST /me/demote (zod-validated)
│   │   ├── practice.ts               # GET /practice/catalog, GET /practice/{level}/{category}/{prompt_type}, GET /practice/times-tables[/question]
│   │   └── digit-recognition/
│   │       ├── port.ts               # DigitRecognitionPort interface
│   │       ├── index.ts              # Exports the singleton instance (OnnxCrnnAdapter)
│   │       ├── OnnxCrnnAdapter.ts    # onnxruntime-web CRNN implementation + CTC decoding
│   │       ├── preprocessing.ts      # Pure canvas-pixels → 32×128 tensor helpers
│   │       └── preprocessing.spec.ts
│   │
│   ├── hooks/
│   │   ├── useCountdown.ts           # Remaining seconds from a duration and a start time (game and practice)
│   │   ├── useGameConfig.ts          # TanStack Query hook for /game/config
│   │   ├── usePlayerProfile.ts       # TanStack Query hooks for profile + promotion
│   │   └── useShinySession.ts        # Shiny mascot easter egg
│   │
│   └── lib/
│       ├── utils.ts                  # cn() utility (clsx + tailwind-merge)
│       ├── grades.ts                 # Grade/level unions, labels, styles (single source)
│       ├── gradeProgress.ts          # Pure XP → segmented-bar progress computation
│       ├── practice.ts               # Pure practice-series logic (options, answers, rating)
│       ├── labels.ts                 # French labels for backend ids/codes (categories, quests, titles, icons, plans, REST/WS errors)
│       └── mathFormat.ts             # Pure math formatting (fr-FR integers, − sign, expression tree, affine)
│
├── index.html                        # Root HTML (SEO meta, Open Graph)
├── CLAUDE.md                         # LLM instructions (commands, conventions)
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.app.json
├── Dockerfile
├── docker-compose.yml
└── nginx.conf
```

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
