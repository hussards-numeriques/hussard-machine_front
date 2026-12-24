# Mode entraînement (`/practice`)

Réservé aux abonnés **Calc Rush+**. **L'entraînement simule le classé sans adversaire** : l'élève
choisit un niveau et une longueur (5, 10 ou 20), et reçoit les questions d'une partie de ce niveau,
avec leur temps limite (`time_limit_seconds`). **Le chrono est indicatif** : il bipe et affiche
« Temps écoulé ! » à zéro, mais l'élève peut continuer à réfléchir. Seule une mauvaise réponse est une
erreur (et permet de passer un calcul) ; la note porte toujours sur toutes les questions.

Réviser une notion ou des tables se fait dans les **cours** ([lessons.md](lessons.md)), avec une autre
règle : réussir N fois, sans note (`LessonTraining`). Le sujet est un `PracticeTopic`
(`services/practice.ts`), union discriminée :

- `{ kind: 'level', level }` : l'entraînement.
- `{ kind: 'notion', level, notion }` et `{ kind: 'timesTables', tables }` : les cours.

## Backend contract

| Route                                                   | Auth   | Réponse                                                                               |
| ------------------------------------------------------- | ------ | ------------------------------------------------------------------------------------- |
| `GET /practice/levels/{level}`                          | Bearer | `{ notion, prompt, answer, time_limit_seconds }` : une question tirée comme en partie |
| `GET /practice/catalog`                                 | Bearer | `{ [Level]: { [category]: notion[] } }` (statique)                                    |
| `GET /practice/notions/{level}/{notion}`                | Bearer | `{ notion, prompt, answer, time_limit_seconds }` : une question aléatoire par appel   |
| `GET /practice/times-tables`                            | Bearer | `{ tables: number[] }` : tables proposées (statique)                                  |
| `GET /practice/times-tables/question?tables=2&tables=7` | Bearer | `{ notion, prompt, answer }` : une question sur l'une des tables passées              |

Les trois routes de question renvoient aussi `unlocked_icon: { id, rarity, url } | null`
(optionnel : absent ou `null` = rien de débloqué). Chaque question demandée compte comme un
effort d'entraînement (y compris dans l'exercice d'un cours) ; le back accorde une icône de profil à 100 / 300 / 1000 / 3000 questions
(`practice-bronze`, `practice-silver`, `practice-gold`, `practice-diamond`), et le champ n'est
renseigné que sur la requête qui franchit le seuil.

`prompt` a exactement le format de `question.prompt` du WebSocket (`questionPromptSchema`,
exporté par `services/gameSchemas.ts`). Erreurs (`ApiError.code`) : `INVALID_TOKEN`,
`ACCOUNT_NOT_FOUND`, `SUBSCRIPTION_REQUIRED` (403, abonnement expiré), `INVALID_LEVEL`,
`PRACTICE_NOT_AVAILABLE` (404, notion absente du niveau).

## Data layer

- `services/practice.ts` : `fetchPracticeCatalog` (zod, puis filtre des niveaux et notions
  inconnus du front : une notion sans libellé n'est jamais proposée),
  `fetchPracticeTimesTables` et `fetchPracticeQuestion(topic)` (l'URL dépend du `PracticeTopic` :
  chemin niveau, chemin niveau/notion, ou `/practice/times-tables/question` avec un paramètre
  `tables` répété).
- `hooks/usePractice.ts` : `usePracticeCatalog()` et `usePracticeTimesTables()`
  (`staleTime: Infinity`, données statiques), `usePracticeQuestion(series, hasNext, onIconUnlocked)` : une requête par question, clé
  `['practice-question', runId, index]`, et, si `hasNext`, la question suivante est préchargée dès que la
  courante est arrivée (pendant que l'élève répond ou lit la correction). Un
  `SUBSCRIPTION_REQUIRED` invalide `['subscription-status']`.
- `lib/practice.ts` (pur, testé) :
  la série (`startSeries`, `answerQuestion`, `nextQuestion`, `isSeriesFinished`,
  `correctCount`), `ratePractice` (`perfect` / `great` ≥ 70 % / `good` ≥ 40 % / `keepGoing`),
  `SERIES_LENGTHS` (5, 10, 20 : 20 est le maximum), encouragements.
  Temps optionnel : `TIME_LIMIT_MIN_SECONDS` (2), `TIME_LIMIT_MAX_SECONDS` (99),
  `DEFAULT_TIME_LIMIT_SECONDS` (12), `clampTimeLimit`, `TYPING_GRACE_SECONDS` (5). `toggleTable` (sélection triée).
  Ces réglages ne servent qu'aux cours. `PracticeSeries` porte `topic` ; `pending` est un `PendingAnswer` (`answered` avec la réponse donnée, ou
  `timedOut`). `timeOutQuestion` marque la question comme expirée (sans effet si une réponse est
  déjà en attente) ; seul l'exercice
  des cours s'en sert, une question expirée n'y est pas une réussite. `teachingLevels` et `closestLevel` servent
  aux cours.
- `hooks/useCountdown.ts` : `useCountdown(durationSeconds, startTimeSeconds)` renvoie les
  secondes restantes (`null` sans durée), rafraîchies toutes les 250 ms ; partagé avec
  `GameView`. `components/CountdownBadge.tsx` affiche `{n}s` (rouge à 3 s ou moins, son `tick`
  quand `ticking`), partagé avec `GameView`.

## Icônes débloquées

`PracticeQuestion.unlockedIcon?: PlayerIcon` (mappé depuis `unlocked_icon`, `null`/absent →
`undefined`). `usePracticeQuestion` appelle le callback dès qu'une question
(courante ou préchargée) porte une icône : le déblocage a lieu à la requête, donc le toast peut
apparaître pendant la question précédente. `hooks/useUnlockedIcons.ts` garde la liste des icônes débloquées
(dédoublonnées par `id`) et invalide `MY_ICONS_QUERY_KEY` ; `PracticeSession` rend `IconUnlockToast` au-dessus de
la série et du résultat : le toast reste affiché 10 s même quand la
question ou l'écran change.

## Écrans

- `pages/PracticePage.tsx` : garde `SubscriberOnly` (non connecté ou `active !== true` →
  `/subscription`), niveau (présélectionné sur le profil) et longueur. Précharge le modèle manuscrit
  (`usePreloadHandwriting`, aussi sur les cours).
- `PracticeSetup` : carte de réglages partagée avec les cours ; reçoit ses étapes et ajoute la
  longueur (titre et aide remplaçables) et le bouton de départ.
- `PracticeSession` : une série de bout en bout (questions, résultat, rejeu, toast d'icône).
- `PracticeRun` : assemble `ProgressSteps` (barre segmentée neutre, sans bon/faux),
  `QuestionClock` et `PracticeQuestionCard`, partagés avec l'exercice des cours. La carte rend
  `QuestionPrompt` et `AnswerInput` du jeu (remontés par question via `key`). Si la question a un temps
  limite, un `CountdownBadge` la décompte ; à zéro,
  « Temps écoulé ! » (`practice.timedOutTitle`) le remplace et la saisie reste ouverte. `onExpire`,
  facultatif, sert aux cours pour afficher la correction. Juste → « Bravo ! » (texte
  varié), Rushy champion, mini-confettis, passage automatique après 1,4 s ou bouton.
  Faux → carte calme (bordure ambre) : réponse donnée barrée, bonne réponse en vert, mot
  d'encouragement ; on avance quand on veut. « Arrêter la série » revient à la configuration.
- `PracticeResult` : note en grand sur toutes les questions, une étoile par question, message selon
  `ratePractice`, confettis, « Rejouer » (nouveau `runId`) ou
  « Changer les réglages » (choix conservés). Le rejeu conserve sujet et
  longueur.

## Points d'entrée (abonnés uniquement)

Bouton « S'entraîner » sur `HomePage` uniquement (pas dans le menu joueur), absent du DOM
si l'abonnement n'est pas actif. Avantage « Mode
entraînement » listé dans `PERKS` de `/subscription`.

## i18n

`practice.*` (dont `timesTablesLabel_one/_other`, résolu par `resolvePracticeTopicLabel`,
`tables`, `tableOption`, `chooseTable`, `timeLimit*`, `timedOutTitle`), `notions.*` (libellé de chaque notion, résolu par `resolveNotionLabel`), `errors.api.PRACTICE_NOT_AVAILABLE`,
`home.practice*`, `subscription.perks.practice`, `icons.unlocked` / `icons.equip` (toast d'icône).

## Tests

`lib/practice.spec.ts`, `services/practice.spec.ts`, `components/practice/PracticeRun.spec.tsx`
(temps limité, verrou du bouton après un temps écoulé), `pages/PracticePage.spec.tsx` (garde,
niveau, série complète, relance, toast d'icône), `lessons/NotionDrill.spec.tsx` (tables, temps limité, délai de saisie, réussites sans pénalité), `components/icons/IconUnlockToast.spec.tsx`, plus les cas de visibilité dans `Header.spec.tsx`
et `HomePage.spec.tsx`.
