# Sound — Game sound effects

Short synthesized sound effects (no music) tied to stimulating actions. Everything is generated at runtime with the Web Audio API: no audio file, no dependency, nothing for crawlers to see, so there is no SEO or bundle-size impact. Works in browsers and in the Capacitor WebView.

## Structure

| File                                        | Role                                                                                                                                                                                |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/lib/sounds.ts`                         | `SoundId` union, `SOUND_NOTES: Record<SoundId, SoundNote[]>` (the "score" of each sound), `midiToFrequency`                                                                         |
| `src/services/sound/port.ts`                | `SoundPlayer` contract (`play`, `unlock`, `suspend`)                                                                                                                                |
| `src/services/sound/WebAudioSoundPlayer.ts` | Adapter: one oscillator + envelope per note, shared compressor and master gain, lazy `AudioContext`. See « iOS » below                                                              |
| `src/services/sound/unlockOnGesture.ts`     | For the app's whole lifetime: `unlock()` on every pointerup/touchend/click/keydown (capture phase) while sounds are on, `suspend()` when the page is hidden. Called in `main.tsx`   |
| `src/hooks/useSoundEnabled.ts`              | On/off preference in `localStorage` (`calc-rush:sound-enabled`, default on), device-only                                                                                            |
| `src/hooks/useAnswerSound.ts`               | Plays `correct`/`wrong` once per question id (survives `AnswerFeedbackPop` remounts)                                                                                                |
| `src/hooks/useSound.ts`                     | Returns `play(id)`, a no-op when sounds are disabled. Components call this, never the player directly                                                                               |
| `src/hooks/useSoundToggle.ts`               | `[enabled, setEnabled]`; turning sounds on unlocks audio inside the tap and plays `correct` as confirmation; turning them off suspends the context (releases the iOS audio session) |
| `src/components/SoundToggle.tsx`            | Speaker button (on / muted) in the `Header`, `LobbyView` (top right) and the `GameView` top bar                                                                                     |

## Where sounds play

| Sound       | Trigger                                                                                                             |
| ----------- | ------------------------------------------------------------------------------------------------------------------- |
| `correct`   | `useAnswerSound` in `GameView`, once per answered question (correct)                                                |
| `wrong`     | `useAnswerSound` in `GameView`, once per answered question (wrong)                                                  |
| `tick`      | `CountdownBadge` (used by `QuestionCard` and practice `PracticeRun`), each of the last 3 seconds while not answered |
| `countdown` | `LaunchCountdownOverlay`, 5→1                                                                                       |
| `go`        | `LaunchCountdownOverlay`, 0                                                                                         |
| `tap`       | `KeypadInput` digit / backspace                                                                                     |
| `xp`        | `EndGameXpProgress` bar animation: 3 to 16 rising blops (`xpBlopCount`), scaled by XP gained vs one grade           |
| `gradeUp`   | `EndGameXpProgress` at the grade-up reveal (~850 ms), after the `xp` fill blops                                     |
| `unlock`    | `TitleUnlockToast` appears                                                                                          |
| `victory`   | `PodiumView` when the current player is in the top 3                                                                |
| `finish`    | `PodiumView` otherwise                                                                                              |

## iOS (Safari and home-screen app)

iOS is far stricter than desktop browsers. The player handles these cases:

- **Audio is lost after an interruption.** Locking the screen, switching apps, a notification or backgrounding the home-screen app suspends the `AudioContext` (or puts it in Safari's non-standard `interrupted` state). It can only be resumed inside a user gesture. So the gesture listeners are never removed: each tap checks `state !== 'running'` and resumes when needed. The check costs nothing once audio runs.
- **Older iOS needs real playback in the gesture.** `unlock()` starts a 1-sample silent buffer before `resume()`.
- **`resume()` can hang or fail.** It is raced against a 400 ms timeout. If an unlock still fails, the context is closed and a new one is created on the next gesture.
- **Stale sounds.** A sound requested while suspended is played only if `resume()` succeeds within 250 ms. Otherwise a burst of old sounds would play on the next tap.
- **Silent switch.** Web Audio follows the ringer switch by default. When `navigator.audioSession` exists (Safari 16.4+), its `type` is set to `'playback'` so sounds play in silent mode too. Side effect: this pauses the user's background music. The audio session is only touched while sounds are enabled, and the in-app toggle is the way to opt out.

## Adding or tuning a sound

1. Add the id to `SoundId`, then its notes in `SOUND_NOTES` (`tsc` flags a missing entry).
2. Call `useSound()` where the action happens and `play('id')` in an event handler or an effect.
3. `src/lib/sounds.spec.ts` checks every sound is well-formed and under 2 s.

The settings toggle lives in `SettingsPage` (`SoundCard`), available to guests too, next to the `SoundToggle` speaker button. Both go through `useSoundToggle`.
