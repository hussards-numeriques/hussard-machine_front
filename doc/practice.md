# Mode entraînement (`/practice`)

Réservé aux abonnés **Calc Rush+**. L'élève choisit un sujet, puis enchaîne une série de 5, 10
ou 20 questions : pas d'adversaire, pas de score pendant la série, temps limité par question
uniquement s'il le demande. Toute la boucle est gérée côté front.

Deux modes de sujet (`PracticeMode` : `'notion' | 'timesTables'`) :

- **Par notion** : un niveau, une catégorie et une notion (`lib/notions.ts`).
- **Tables de multiplication** : une ou plusieurs tables, indépendantes du niveau scolaire.

Le sujet de la série est un `PracticeTopic` (`services/practice.ts`), union discriminée :
`{ kind: 'notion', level, notion }` ou `{ kind: 'timesTables', tables: number[] }`.

## Backend contract

| Route                                                   | Auth   | Réponse                                                                             |
| ------------------------------------------------------- | ------ | ----------------------------------------------------------------------------------- |
| `GET /practice/catalog`                                 | Bearer | `{ [Level]: { [category]: notion[] } }` (statique)                                  |
| `GET /practice/notions/{level}/{notion}`                | Bearer | `{ notion, prompt, answer, time_limit_seconds }` : une question aléatoire par appel |
| `GET /practice/times-tables`                            | Bearer | `{ tables: number[] }` : tables proposées (statique)                                |
| `GET /practice/times-tables/question?tables=2&tables=7` | Bearer | `{ notion, prompt, answer }` : une question sur l'une des tables passées            |

Les deux routes de question renvoient aussi `unlocked_icon: { id, rarity, url } | null`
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
  chemin niveau/notion, ou `/practice/times-tables/question` avec un paramètre
  `tables` répété).
- `hooks/usePractice.ts` : `usePracticeCatalog()` et `usePracticeTimesTables()`
  (`staleTime: Infinity`, données statiques), `usePracticeQuestion(series, hasNext, onIconUnlocked)` : une requête par question, clé
  `['practice-question', runId, index]`, et, si `hasNext`, la question suivante est préchargée dès que la
  courante est arrivée (pendant que l'élève répond ou lit la correction). Un
  `SUBSCRIPTION_REQUIRED` invalide `['subscription-status']`.
- `lib/practice.ts` (pur, testé) : `resolvePracticeOptions` (catégories du niveau, notions de la
  catégorie, sélection automatique quand il n'y a qu'une notion, choix invalides ignorés),
  la série (`startSeries`, `answerQuestion`, `nextQuestion`, `isSeriesFinished`,
  `correctCount`), `ratePractice` (`perfect` / `great` ≥ 70 % / `good` ≥ 40 % / `keepGoing`),
  `SERIES_LENGTHS` (5, 10, 20 : 20 est le maximum), symboles de catégorie et encouragements.
  Temps optionnel : `TIME_LIMIT_MIN_SECONDS` (2), `TIME_LIMIT_MAX_SECONDS` (99),
  `DEFAULT_TIME_LIMIT_SECONDS` (12), `clampTimeLimit`, `defaultTimeLimits` (un réglage par mode :
  actif sur les tables de multiplication, inactif par notion, sauf en arrivant d'un cours « par
  cœur »), `TYPING_GRACE_SECONDS` (5). `toggleTable` (sélection triée).
  `PracticeSeries` porte `topic` et `timeLimitSeconds` (`null` = pas de limite) ; `pending` est un `PendingAnswer` (`answered` avec la réponse donnée, ou
  `timedOut`). `timeOutQuestion` marque la question comme expirée (sans effet si une réponse est
  déjà en attente) ; une question expirée vaut `toReview` dans
  `outcomes` : elle ne compte pas dans la note. `parsePracticePreset` lit le niveau et la notion
  transmis par un cours dans l'état de navigation ; `teachingLevels` et `closestLevel` servent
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
(dédoublonnées par `id`) et invalide `MY_ICONS_QUERY_KEY` ; `PracticePage` rend `IconUnlockToast` au-dessus de
tous les écrans (configuration, série, résultat) : le toast reste affiché 10 s même quand la
question ou l'écran change.

## Écrans (`pages/PracticePage.tsx` orchestre)

- Garde (`PracticeCatalogGate`, qui s'appuie sur `SubscriberOnly` et charge le catalogue ; partagée
  avec les cours) : non connecté, `active !== true` ou `SUBSCRIPTION_REQUIRED` →
  `<Navigate to="/subscription">`.
  Précharge le modèle manuscrit si le mode de saisie est `handwriting`.
- `PracticeSetup` : choix du mode (par notion / tables). Notion : niveau (présélectionné sur
  `usePlayerProfile().data.level`), catégories en tuiles avec symbole, notions (étape masquée
  s'il n'y en a qu'une), lien « Voir le cours » de la notion choisie. Tables : `PracticeTablesPicker` (au moins une table). Puis longueur
  5/10/20 et `PracticeTimeLimit` (un réglage par mode, « Sans limite » ou « Limité » avec un champ de
  secondes de 2 à 99 et boutons −/+, valeur conservée quand on désactive puis réactive la
  limite). En saisie manuscrite, un avertissement s'affiche sous 5 s
  (`practice.timeLimitHandwritingHint`). Les choix (mode, tables, temps) sont conservés dans
  `PracticePage` entre la configuration et la série. Un échec du chargement des tables
  n'affecte que ce parcours (`TimesTablesState` : erreur et « Réessayer » dans
  `PracticeTablesPicker`) ; seul un échec du catalogue affiche `PracticeCatalogError`.
- `PracticeRun` : assemble `ProgressSteps` (barre segmentée neutre, sans bon/faux),
  `QuestionClock` et `PracticeQuestionCard`, partagés avec l'exercice des cours. La carte rend
  `QuestionPrompt` et `AnswerInput` du jeu (remontés par question via `key`). Si `timeLimitSeconds` est défini,
  un `CountdownBadge` décompte chaque question, avec 5 secondes de plus, une seule fois par
  question, dès que l'élève commence à répondre ; à zéro, `onTimeOut` appelle `timeOutQuestion` :
  carte « Temps écoulé ! » (`practice.timedOutTitle`) avec la bonne réponse. Juste → « Bravo ! » (texte
  varié), Rushy champion, mini-confettis, passage automatique après 1,4 s ou bouton.
  Faux → carte calme (bordure ambre) : réponse donnée barrée, bonne réponse en vert, mot
  d'encouragement ; on avance quand on veut. « Arrêter la série » revient à la configuration.
- `PracticeResult` : note en grand sur les seules questions répondues, nombre de calculs « à
  revoir » (temps écoulé), une étoile par question (couleur neutre si à revoir), message selon
  `ratePractice`, confettis, « Rejouer cette notion » (nouveau `runId`) ou
  « Changer de notion » (retour à la configuration avec les choix conservés). En mode tables, les
  libellés deviennent « Rejouer ces tables » / « Changer de tables ». Le rejeu conserve sujet,
  longueur et temps limite.

## Points d'entrée (abonnés uniquement)

Bouton « S'entraîner » sur `HomePage` uniquement (pas dans le menu joueur), absent du DOM
si l'abonnement n'est pas actif. Avantage « Mode
entraînement » listé dans `PERKS` de `/subscription`.

## i18n

`practice.*` (dont `timesTablesLabel_one/_other`, résolu par `resolvePracticeTopicLabel`,
`mode*`, `tables`, `tableOption`, `chooseTable`, `timeLimit*`, `timedOutTitle`, `replayTables`,
`changeTables`), `notions.*` (libellé de chaque notion, résolu par `resolveNotionLabel`), `errors.api.PRACTICE_NOT_AVAILABLE`,
`home.practice*`, `subscription.perks.practice`, `icons.unlocked` / `icons.equip` (toast d'icône).

## Tests

`lib/practice.spec.ts`, `services/practice.spec.ts`, `components/practice/PracticeRun.spec.tsx`
(temps limité, délai de saisie, verrou du bouton après un temps écoulé), `pages/PracticePage.spec.tsx` (garde,
configuration, série complète, relance, toast d'icône), `components/icons/IconUnlockToast.spec.tsx`, plus les cas de visibilité dans `Header.spec.tsx`
et `HomePage.spec.tsx`.
