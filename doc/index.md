# Calc Rush — LLM Documentation

Calc Rush is a **multiplayer mental math** web application. Players join a lobby, answer math questions in real time, and are ranked by score. The frontend is built with React 19 + TypeScript + Tailwind CSS, connected to a backend via REST and WebSocket.

Production URL: `https://www.calc-rush.fr/`

---

## How to use this documentation

Identify the relevant feature below, read the corresponding file, then act.
To understand the general code organization (file tree, stack, data flow), start with [architecture.md](architecture.md).

---

## Feature index

### [architecture.md](architecture.md)

Tech stack, environment variables, full project file tree, and main data flow. **Starting point if you don't know the project.**

### [game-flow.md](game-flow.md)

Everything about the game lifecycle: game states (`WAITING → COUNTDOWN → IN_PROGRESS → FINISHED`), `GameClient` (WebSocket + REST), WS message protocol, `GameContext`.
→ Read when: adding a WS message, modifying start logic, touching the Game context.

### [game-views.md](game-views.md)

The three views rendered during a game: `LobbyView` (waiting lobby), `GameView` (question + timer + scoreboard), `PodiumView` (results + confetti).
→ Read when: modifying in-game display, adding a UI element to a game view.

### [answer-input.md](answer-input.md)

The `AnswerInput` component and its port/adapter pattern: `KeyboardInput` (desktop) vs `HandwritingInput` (touch, default) vs `KeypadInput`. Full details of the handwritten digit recognition pipeline (whole-number input, client-side ONNX CRNN via onnxruntime-web, model preloaded in the lobby).
→ Read when: modifying answer input, adding an input mode, touching handwriting recognition.

### [auth.md](auth.md)

`AuthClient` (login, register, logout, automatic token refresh), `AuthContext`/`AuthProvider`, `AuthModal`. Authentication is optional — unauthenticated players can play but don't save their XP.
→ Read when: adding an authenticated API call, modifying the login flow, protecting a page.

### [player-profile.md](player-profile.md)

Profile page: display of school level, grade (Bronze → Diamond), segmented XP bar, game history, and promotion button.
→ Read when: adding a stat to the profile, modifying the grade/level system, touching history.

### [streak.md](streak.md)

Daily streak: route `/me/streak`, hex port `services/streak` (`deriveStreakStatus`), `StreakProvider`/`useStreak`, and components `StreakBadge` / `StreakFlame` (evolving flame by tier) / `DailyQuestIcon`.
→ Read when: modifying the streak display, the tier thresholds, or reusing the flame icon elsewhere.

### [quests-titles.md](quests-titles.md)

Quêtes progressives et titres cosmétiques **par niveau scolaire** : route `/quests`
(sélecteur de niveau, niveau actuel actif / autres niveaux en lecture seule), service
hexagonal `services/quests` (`GET /quests`, `GET /me/titles?level=`, `PUT /me/selected-title`),
composants `PlayerTitle` / `QuestProgressCard` / `TitlesLevelBanner` / `TitleUnlockToast`,
texte titres de la modale de changement de niveau, et la détection de déblocage par diff au
niveau de la partie (`useTitleUnlocks`).
→ Read when: modifying quest/title display, thresholds, per-level titles, or the unlock-toast detection.

### [player-icons.md](player-icons.md)

Player profile icons: `GET /icons` (catalog), `GET /me/icons`, `PUT /me/selected-icon`,
the `selected_icon_url` field on `GET /me/details`, and the front-end `/icons` page
(picker, mirrors `/quests`) plus its display on the profile avatar.
→ Read when: displaying a player's profile icon, building an icon picker, or touching
`/me/details`'s response shape.

### [install.md](install.md)

Page `/app` « Installer l'appli » : onglets iPhone / Android (pré-sélection par user agent), étapes « écran d'accueil » (Safari → Partager, Chrome → ⋮), liens App Store / Google Play via `VITE_IOS_APP_URL` / `VITE_ANDROID_APP_URL` (sinon illustration « Bientôt disponible »), points d'entrée (accueil, footer) et SEO.
→ Read when: touching the install page, store links, or detecting the installed (standalone) app.

### [mascot.md](mascot.md)

Rushy, la mascotte (calculatrice speedy) : composant `<Mascot>` et ses 5 poses,
charte/anatomie, et le pipeline de génération des assets statiques (favicon, PWA,
bannière OG) via `npm run generate:icons`.
→ Read when: afficher la mascotte dans l'app, ajouter une pose, ou régénérer les icônes.

### [mobile.md](mobile.md)

Android app (Capacitor): `mobileandroid/` native project, `build:mobile` / `cap:sync` / `apk` scripts, and how native code (`NativeAppBridge`, `PushRegistration`, `@capacitor/*`) is kept out of the web bundle.
→ Read when: touching native features, the mobile build, or anything imported from `@capacitor/*`.

### [sound.md](sound.md)

Synthesized sound effects (Web Audio, no files, no music): `SoundId` + `SOUND_NOTES` score in `lib/sounds.ts`, `SoundPlayer` port/adapter, iOS unlock/interruption handling, `useSound` / `useSoundEnabled` / `useSoundToggle`, the list of triggers, the speaker button and the Settings toggle.
→ Read when: adding or tuning a sound, or wiring a sound to a new action.

### [i18n.md](i18n.md)

Interface in 6 languages (fr, en, es, it, pt-BR, de): `'auto' | Locale` preference, `resolveLocale`, locale file layout, adding a key or a language, short/long level labels, legal notice, Stripe locale.
→ Read when: adding or changing any user-visible text, or adding a language.

### [routing.md](routing.md)

Route structure (`AppLayout` vs `GameLayout`), role of `GamePage` as view orchestrator, navigation convention with state.
→ Read when: adding a page, modifying navigation, understanding how `GamePage` switches between views.

### [practice.md](practice.md)

Mode entraînement réservé aux abonnés Calc Rush+ : route `/practice`, `GET /practice/catalog` et
`GET /practice/{level}/{category}/{prompt_type}`, plus les routes de tables de multiplication
`GET /practice/times-tables` et `GET /practice/times-tables/question` (`services/practice.ts`,
`hooks/usePractice.ts`), temps limité optionnel par question (`useCountdown`),
logique pure de série (`lib/practice.ts`), écrans configuration / question / résultat
(`components/practice/`), points d'entrée visibles uniquement pour les abonnés.
→ Read when: touching practice mode, the topic (prompt type) labels, or the subscriber-only entry points.

### [subscription.md](subscription.md)

Achat d'abonnement Stripe Checkout (1/3/12 mois, achat unique), pages de retour
succès/annulation, offre « Calc Rush+ » (page orientée bénéfices), couronne + carte du menu joueur dans le header, et bandeau de pause sur `/quests` quand inactif.
→ Read when: touching `/subscription*` routes, checkout, or the quests pause
banner.

### [conventions.md](conventions.md)

TypeScript rules, port/adapter pattern, Tailwind styles **(graphic charter: page card patterns, typography, color tokens)**, no comments policy, validation commands, tests.
→ Read before writing code to follow existing patterns, especially before creating a new page (pick the right card pattern).

---

## Key dependencies

| Package                             | Usage                         |
| ----------------------------------- | ----------------------------- |
| `react-router-dom` v7               | SPA routing                   |
| `onnxruntime-web` v1                | Handwritten digit recognition |
| `canvas-confetti`                   | Podium animations             |
| `clsx` + `tailwind-merge`           | CSS class composition         |
| `zod` + `@tanstack/react-form`      | Form validation (AuthModal)   |
| `vitest` + `@testing-library/react` | Unit tests                    |
