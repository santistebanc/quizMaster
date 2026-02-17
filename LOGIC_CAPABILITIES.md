# QuizMaster – Logic capabilities

Each rule uses:

- **ON** — event or trigger  
- **IF** — conditions that must hold  
- **UPDATE** — changes to game state  
- **DO** — side effects (e.g. broadcast, UI, timer)

---

## State and possible values

### Game (root)

| Piece of state | Type | Possible values |
|----------------|------|------------------|
| **state** | State | `Lobby`, `CategoryReveal`, `Questioning`, `QuestioningComplete`, `GivingAnswer`, `AnswerEvaluation`, `AnswerCorrect`, `AnswerWrong`, `OptionsReveal`, `CorrectOptionReveal`, `AnswerReveal`, `GameOver` |
| **roomId** | string | Room identifier (e.g. URL path). |
| **currentRound** | number \| null | `null` (game not started), or 0-based index into `rounds`. |
| **revealIndex** | number | Index into reveal words for word-by-word reveal; `-1` = none shown yet. |
| **users** | User[] | All users who have joined the room (players + screens). Disconnected users stay in list; in the sync payload `connectionIds` is injected from the connection tracker (empty = disconnected). |
| **rounds** | Round[] | One entry per round; each has `question` only (answers live on User). |
| **config** | Config | Timeouts and point values (see below). |

### Config

| Piece of state | Type | Possible values |
|----------------|------|------------------|
| **correctBuzzPoints** | number | Points for a correct buzz answer. |
| **wrongBuzzPoints** | number | Points for a wrong buzz answer (typically ≤ 0). |
| **correctOptionPoints** | number | Points for correct multiple-choice selection. |
| **wrongOptionPoints** | number | Points for wrong multiple-choice selection (typically ≤ 0). |
| **categoryTimeout** | number | ms to show category before auto-**$next** to Questioning. |
| **beforeOptionsTimeout** | number | ms after QuestioningComplete before auto-**$next** to OptionsReveal. |
| **optionsTimeout** | number | ms in OptionsReveal before auto-**$next** to CorrectOptionReveal. |

### User

| Piece of state | Type | Possible values |
|----------------|------|------------------|
| **id** | string | Unique user/connection id (e.g. deviceId or connection id). |
| **type** | UserKind | `"player"` \| `"screen"`. |
| **isAdmin** | boolean | Can send admin events and edit names/scores/admin. |
| **name** | string | Display name. |
| **connectionIds** | string[] (optional on server) | Connection IDs for this user (e.g. multiple tabs). Not stored in server game state; injected from connection tracker when building sync payload. Empty/absent = disconnected. |
| **answers** | Answer[] | All answers from this user across rounds. |
| **extraPoints** | number | Manual score adjustment. Total points = sum(derived answer points) + extraPoints. |

*Connection-time type* (before stored in game): **ConnectionUserType** = `"player"` \| `"screen"` \| `"admin"` (admin is stored as player with `isAdmin: true`).

### Round

| Piece of state | Type | Possible values |
|----------------|------|------------------|
| **question** | Question | id, category, text, answer, options, date_created, ttsDuration. |

Round answers are derived from `users[].answers` filtered by current question id, with `playerId` attached (`Answer & { playerId: string }`).

### Answer (on User; no playerId)

| Piece of state | Type | Possible values |
|----------------|------|------------------|
| **questionId** | string | Matches current round’s question id. |
| **answerGiven** | string \| undefined | Text answer (buzzer) or selected option text; undefined until submitted. |
| **evaluation** | Evaluation \| undefined | `undefined` (pending), `"correct"` \| `"wrong"` once judged. |
| **buzzed** | boolean | `true` = buzzer answer; `false` = option-only answer. |

### Derived (not stored)

| Value | Computed from |
|-------|----------------|
| **revealWords** | `getRevealWords(game)` = current question’s `text.trim().split(/\s+/)` (empty if no round/question). |
| **optionsRevealedThisRound** | `isOptionsRevealedThisRound(game)` = `state === "OptionsReveal" \|\| state === "CorrectOptionReveal"`. |
| **adjustment (extraPoints)** | In breakdown: `user.extraPoints` (manual score adjustment). |
| **answer points** | `getAnswerPoints(answer, config)` = derived from evaluation, buzzed, and config (0 if not evaluated). |
| **roundAnswers** | `getRoundAnswers(game)` = from each player's `answers` for current question id, with playerId attached. |
| **has selected option** | For scoreboard: `!answer.buzzed && answer.answerGiven != null && answer.answerGiven !== ""`. |

### State tags (derived from state)

Used for UI and helpers (e.g. `isInRound`, `isQuestionVisible`, `isScoringDone`):

- **pre-question**: CategoryReveal (question card hidden).
- **in-round**: CategoryReveal, Questioning, QuestioningComplete, GivingAnswer, AnswerEvaluation, AnswerCorrect, AnswerWrong, OptionsReveal, CorrectOptionReveal, AnswerReveal.
- **question-phase**: Questioning, QuestioningComplete, GivingAnswer, AnswerEvaluation, AnswerCorrect, AnswerWrong.
- **scoring-done**: CorrectOptionReveal (and after OptionsReveal $next).

---

## 1. State machine transitions (events)

### Lobby

**ON** Admin sends **$start**  
**IF** state is Lobby and `currentRound === null`  
**UPDATE** `currentRound = 0`, state → **CategoryReveal**  
**DO** Server broadcasts sync, schedules state timer.

**ON** Admin sends **$start**  
**IF** state is Lobby and `currentRound !== null` and `currentRound + 1 < rounds.length`  
**UPDATE** `currentRound++`, state → **CategoryReveal**  
**DO** Server broadcasts sync, schedules state timer.

**ON** Admin sends **$start**  
**IF** state is Lobby and `currentRound !== null` and `currentRound + 1 >= rounds.length`  
**UPDATE** state → **GameOver**  
**DO** Server broadcasts sync.

**ON** Admin sends **$reset**  
**IF** state is Lobby  
**UPDATE** `currentRound = null`, clear all users' `answers` and set `extraPoints = 0`  
**DO** Server broadcasts sync.

---

### CategoryReveal

**ON** Admin sends **$next** (or timer fires **$next** after `config.categoryTimeout` ms)  
**IF** state is CategoryReveal  
**UPDATE** Run `initReveal(game)` (`revealIndex = -1`; reveal words derived from question text), state → **Questioning**  
**DO** Server broadcasts sync, schedules **wordTick** timer.

---

### Questioning

**ON** **wordTick** (timer)  
**IF** state is Questioning and `revealIndex + 1 < getRevealWords(game).length`  
**UPDATE** `revealIndex++`  
**DO** Server broadcasts sync, schedules next wordTick.

**ON** **wordTick** (timer)  
**IF** state is Questioning and `revealIndex + 1 >= getRevealWords(game).length`  
**UPDATE** state → **QuestioningComplete**  
**DO** Server broadcasts sync, schedules **$next** timer.

**ON** **playerBuzz** (playerId)  
**IF** state is Questioning and that player has not answered this round  
**UPDATE** Add buzz answer for player to current round, state → **GivingAnswer**  
**DO** Server broadcasts sync.

**ON** Admin sends **$next**  
**IF** state is Questioning  
**UPDATE** `revealIndex = getRevealWords(game).length - 1`, state → **OptionsReveal**  
**DO** Server broadcasts sync, schedules **$next** timer.

---

### QuestioningComplete

**ON** **playerBuzz** (playerId)  
**IF** state is QuestioningComplete and that player has not answered  
**UPDATE** Add buzz answer, state → **GivingAnswer**  
**DO** Server broadcasts sync.

**ON** Admin sends **$next** (or timer after `config.beforeOptionsTimeout` ms)  
**IF** state is QuestioningComplete  
**UPDATE** state → **OptionsReveal**  
**DO** Server broadcasts sync, schedules **$next** timer.

---

### GivingAnswer

**ON** **playerBuzz** (playerId)  
**IF** state is GivingAnswer and that player has not answered  
**UPDATE** Add buzz answer for that player (state unchanged)  
**DO** Server broadcasts sync.

**ON** **answerSubmit** (playerId, answerGiven)  
**IF** state is GivingAnswer  
**UPDATE** Set current buzzer’s `answerGiven`, state → **AnswerEvaluation**  
**DO** Server broadcasts sync.

**ON** Admin sends **$skip**  
**IF** state is GivingAnswer and there is a current buzzer  
**UPDATE** Set current buzzer’s `answerGiven` to empty, state → **AnswerEvaluation**  
**DO** Server broadcasts sync.

---

### AnswerEvaluation

**ON** Admin sends **$correct**  
**IF** state is AnswerEvaluation and there is a current buzzer  
**UPDATE** Set that answer’s evaluation to correct; if question has words set `revealIndex` to last word, state → **AnswerCorrect**  
**DO** Server broadcasts sync.

**ON** Admin sends **$wrong**  
**IF** state is AnswerEvaluation and there is a current buzzer  
**UPDATE** Set that answer’s evaluation to wrong, state → **AnswerWrong**  
**DO** Server broadcasts sync.

---

### AnswerCorrect

**ON** Admin sends **$next**  
**IF** state is AnswerCorrect  
**UPDATE** state → **Lobby**  
**DO** Server broadcasts sync.

---

### AnswerWrong

**ON** Admin sends **$next**  
**IF** state is AnswerWrong  
**UPDATE** Run `resolveNextAfterWrongOrSkip(game)`: if another unevaluated buzzer exists → state **GivingAnswer**; else if all players have buzzed → state **AnswerReveal**; else state **Questioning**  
**DO** Server broadcasts sync (and may schedule timer if now Questioning).

---

### OptionsReveal

**ON** **selectOption** (playerId, answerGiven)  
**IF** state is OptionsReveal  
**UPDATE** Add or update option answer for that player; `evaluation` stays **undefined** until CorrectOptionReveal  
**DO** Server broadcasts sync.

**ON** Admin sends **$next** (or timer after `config.optionsTimeout` ms)  
**IF** state is OptionsReveal  
**UPDATE** Run `setOptionEvaluations(game)` (set correct/wrong for all option answers in current round), then state → **CorrectOptionReveal**  
**DO** Server broadcasts sync.

---

### CorrectOptionReveal

**ON** Admin sends **$next**  
**IF** state is CorrectOptionReveal  
**UPDATE** state → **Lobby**  
**DO** Server broadcasts sync.

---

### AnswerReveal

**ON** Admin sends **$next**  
**IF** state is AnswerReveal  
**UPDATE** state → **Lobby**  
**DO** Server broadcasts sync.

---

### GameOver

**ON** Admin sends **$exit**  
**IF** state is GameOver  
**UPDATE** state → **Lobby** (round/answers/overrides unchanged)  
**DO** Server broadcasts sync.

---

## 2. Admin events (available in every state)


**ON** **userSetName** (userId, name)  
**IF** (any state)  
**UPDATE** Set that user’s `name` to trimmed value  
**DO** Server broadcasts sync; may persist to storage by deviceId.

**ON** **userSetAdmin** (userId)  
**IF** (any state)  
**UPDATE** Toggle that user’s `isAdmin`  
**DO** Server broadcasts sync; may persist to storage.

**ON** **userSetScore** (userId, points)  
**IF** (any state)  
**UPDATE** Set that user's `extraPoints` so (sum of derived answer points + extraPoints) = requested score  
**DO** Server broadcasts sync.

---

## 3. UI display rules

### Main layout (GameView)

**ON** Render  
**IF** state is **Lobby**  
**UPDATE** —  
**DO** Show Lobby (room title, round info, admin Start/Next Round and Reset).

**ON** Render  
**IF** state is in-round (any round state)  
**UPDATE** —  
**DO** Show RoundView (question screen + state-specific view).

**ON** Render  
**IF** state is **GameOver** and exactly one winner  
**UPDATE** —  
**DO** Show winner name + “Wins!”.

**ON** Render  
**IF** state is **GameOver** and multiple winners  
**UPDATE** —  
**DO** Show winner names joined by “ & ” + “Tie!”.

**ON** Render  
**IF** state is **GameOver** and no winners  
**UPDATE** —  
**DO** Show “Game Over!”.

**ON** Render  
**IF** state is **GameOver** and user is admin  
**UPDATE** —  
**DO** Show Exit button (sends **$exit**).

**ON** Render  
**IF** user is a **screen** and in game  
**UPDATE** —  
**DO** Header shows screen badge with name (instead of round badge).

**ON** Render  
**IF** in round and user is not a screen  
**UPDATE** —  
**DO** Header shows “Round N / Total”.

**ON** Render  
**IF** game exists  
**UPDATE** —  
**DO** Show Scoreboard (see below).

---

### Round view (what’s on screen)

**ON** Render round view  
**IF** state has tag **pre-question** (e.g. CategoryReveal)  
**UPDATE** —  
**DO** Do **not** show question card (category/question text).

**ON** Render round view  
**IF** state does **not** have tag **pre-question**  
**UPDATE** —  
**DO** Show question card (category, question text, word-by-word reveal per `revealIndex`).

**ON** Render round view  
**IF** state is OptionsReveal or CorrectOptionReveal (options visible = derived)  
**UPDATE** —  
**DO** Show persistent options view (options list or correct answer).

**ON** Render round view  
**IF** state is **CategoryReveal**  
**UPDATE** —  
**DO** Show CategoryRevealView (category text only).

**ON** Render round view  
**IF** state is **Questioning**  
**UPDATE** —  
**DO** Show QuestioningView (word reveal + buzzer).

**ON** Render round view  
**IF** state is **QuestioningComplete**  
**UPDATE** —  
**DO** Show QuestioningCompleteView (full question + buzzer).

**ON** Render round view  
**IF** state is **GivingAnswer**  
**UPDATE** —  
**DO** Show GivingAnswerView (current buzzer input).

**ON** Render round view  
**IF** state is **AnswerEvaluation**  
**UPDATE** —  
**DO** Show AnswerEvaluationView (admin correct/wrong/skip).

**ON** Render round view  
**IF** state is **AnswerCorrect**  
**UPDATE** —  
**DO** Show AnswerCorrectView.

**ON** Render round view  
**IF** state is **AnswerWrong**  
**UPDATE** —  
**DO** Show AnswerWrongView.

**ON** Render round view  
**IF** state is **AnswerReveal**  
**UPDATE** —  
**DO** Show AnswerRevealView.

**ON** Render round view  
**IF** state is **OptionsReveal** and not overridden by persistent view  
**UPDATE** —  
**DO** Show OptionsRevealView.

**ON** Render round view  
**IF** state is **CorrectOptionReveal** and not overridden  
**UPDATE** —  
**DO** Show CorrectOptionRevealView.

---

### Scoreboard

**ON** Render scoreboard  
**IF** game is null (rows from game is null)  
**UPDATE** —  
**DO** Do not render scoreboard.

**ON** Render scoreboard  
**IF** state is **GameOver** and there are score breakdowns  
**UPDATE** —  
**DO** Show GameOverScoreboard (per-player breakdown, editable name/score for admins).

**ON** Render scoreboard  
**IF** game exists and not (GameOver with breakdowns) and `rows.length === 0`  
**UPDATE** —  
**DO** Show “No players in the room.”.

**ON** Render scoreboard  
**IF** game exists and not (GameOver with breakdowns) and `rows.length > 0`  
**UPDATE** —  
**DO** Show in-round scoreboard: players (including disconnected with answers) by score; each row: name, current round answer/buzz/options, total; admins can edit name/score/admin.

---

### Admin panel

**ON** Render  
**IF** User is admin and game exists and current state has at least one **$** admin event  
**UPDATE** —  
**DO** Show admin panel (dropdown with events for current state).

---

### Buzzer button (players)

**ON** Render  
**IF** User is the current buzzer (giving answer)  
**UPDATE** —  
**DO** Hide buzzer.

**ON** Render  
**IF** User already buzzed and that answer was evaluated  
**UPDATE** —  
**DO** Hide buzzer.

**ON** Render  
**IF** User is a player, state accepts buzz, and user has not been evaluated  
**UPDATE** —  
**DO** Show buzzer (“Buzz” or place label 1st, 2nd, … if already buzzed).

---

## 4. Connection & server effects

**ON** Client connects (valid **userType**, optional **name** / **deviceId**)  
**IF** —  
**UPDATE** Add or update user in `game.users`; load/save prefs by deviceId  
**DO** Send **welcome** (userId) to client; broadcast **sync** (game); schedule state timer if any.

**ON** A connection for a userId closes  
**IF** —  
**UPDATE** Remove that connection id from the connection tracker (single source of truth); user stays in `game.users`.  
**DO** Broadcast **sync** (game with connectionIds injected from tracker) so clients see updated connection state; disconnected = empty `connectionIds` for that user.

**ON** Any game event is processed (client or timer)  
**IF** —  
**UPDATE** (per event handler above)  
**DO** Broadcast **sync** (game); reschedule state timer from `getStateTimeout(game)`.

---

## 5. Data / scoring rules

**ON** Display total for a player  
**IF** —  
**UPDATE** —  
**DO** Total = sum(`getAnswerPoints(answer, config)`) + `user.extraPoints`. Adjustment in breakdown = `user.extraPoints`.

**ON** **initReveal** runs  
**IF** —  
**UPDATE** `revealIndex = -1` (reveal words derived from current question text)  
**DO** —  

**ON** **addOptionAnswer** (playerId, answerGiven)  
**IF** —  
**UPDATE** Compare answerGiven to current question’s correct answer; add/upsert option answer with answerGiven; evaluation stays undefined until setOptionEvaluations (when entering CorrectOptionReveal)  
**DO** —  

---

*From `src/shared/machine.ts`, `src/shared/gameLogic.ts`, `src/shared/helpers.ts`, and main UI components.*
