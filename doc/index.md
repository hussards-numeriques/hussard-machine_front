# Calc Rush — LLM Documentation

Calc Rush is a **multiplayer mental math** web application. Players join a lobby, answer math questions in real time, and are ranked by score. The frontend talks to the backend via REST and WebSocket.

**This is the map**: open only the docs relevant to your task.

| File                                   | Covers                                                                                                        | Read when                                                         |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| [architecture.md](architecture.md)     | Tech stack, env variables, folder map, main data flow                                                         | You don't know the project, or are unsure where code belongs      |
| [conventions.md](conventions.md)       | Port/adapter pattern, Tailwind graphic charter (page card patterns, typography, color tokens), tests          | Before writing a component or a page                              |
| [routing.md](routing.md)               | Routes, `AppLayout` vs `GameLayout`, `GamePage` as view orchestrator, navigation with state                   | You add a page or touch navigation                                |
| [i18n.md](i18n.md)                     | 6 languages, `'auto' \| Locale` preference, adding a key or a language, tone, level labels                    | You add or change any user-visible text                           |
| [seo.md](seo.md)                       | Meta tags, canonical, sitemap, page titles                                                                    | You add a public page or change site metadata                     |
| [game-flow.md](game-flow.md)           | Game states, `GameClient` (WebSocket + REST), WS message protocol, `GameContext`, private lobby host controls | You add a WS message, or touch start logic or the Game context    |
| [game-views.md](game-views.md)         | `LobbyView`, `GameView`, `PodiumView`, one `QuestionPrompt` component per display form                        | You change the in-game display or add a question type             |
| [answer-input.md](answer-input.md)     | `AnswerInput` port/adapter (keyboard, handwriting, keypad), client-side ONNX digit recognition                | You touch answer input or handwriting recognition                 |
| [practice.md](practice.md)             | Subscriber-only practice mode `/practice`: by notion or times tables, optional timer                          | You touch practice mode or its entry points                       |
| [lessons.md](lessons.md)               | Subscriber-only lessons `/lessons`: notions, by-heart and method lessons, video player, exercise, medals      | You add a lesson or a notion, or touch the lesson pages           |
| [auth.md](auth.md)                     | `AuthClient` (login, register, logout, token refresh), `AuthProvider`, `AuthModal`; auth is optional          | You add an authenticated call, protect a page or change login     |
| [player-profile.md](player-profile.md) | `/profile`: school level, grade, XP bar, history, promotion and demotion                                      | You touch the profile, grades or levels                           |
| [streak.md](streak.md)                 | Daily streak: `/me/streak`, `StreakProvider`, `StreakBadge` / `StreakFlame`                                   | You touch the streak display or tier thresholds                   |
| [quests-titles.md](quests-titles.md)   | `/quests`: quests and cosmetic titles per school level, unlock detection by diff (`useTitleUnlocks`), toast   | You touch quests, titles or the unlock toast                      |
| [player-icons.md](player-icons.md)     | `/icons`: icon catalog, picker, profile avatar, unlock toast                                                  | You touch player icons                                            |
| [subscription.md](subscription.md)     | Calc Rush+: Stripe Checkout, return pages, parental gate, header crown, hidden `/vip` page                    | You touch `/subscription*`, checkout or a subscriber-only feature |
| [sound.md](sound.md)                   | Synthesized sounds (Web Audio): `SOUND_NOTES`, `SoundPlayer`, iOS unlock, mute toggle                         | You add, tune or trigger a sound                                  |
| [mascot.md](mascot.md)                 | Rushy the mascot: `<Mascot>` poses, icon generation (`npm run generate:icons`)                                | You show the mascot or regenerate favicon, PWA or OG images       |
| [install.md](install.md)               | `/app` install page: iPhone / Android steps, store links                                                      | You touch the install page, store links or standalone detection   |
| [mobile.md](mobile.md)                 | Android app (Capacitor): builds, keeping native code out of the web bundle                                    | You touch native features, the mobile build or `@capacitor/*`     |
