/**
 * Game Logic - All getters, mutations, and helpers in one place.
 *
 * This is the single source of truth for all game state operations.
 * Import from here (via shared/index.ts) for any game logic needs.
 */

import type {
  State,
  Game,
  Round,
  Answer,
  User,
  Question,
  Evaluation,
  Config,
  ScoreboardRowData,
  ScoreBreakdownItem,
  PlayerScoreBreakdown,
  RoundViewState,
  BuzzerButtonState,
  LobbyState,
  RoundLabelState,
  CurrentGameData,
} from "./types";
import { MACHINE } from "./machine";

// ══════════════════════════════════════════════════════════════════════════════
// GETTERS (Pure query functions)
// ══════════════════════════════════════════════════════════════════════════════

/** Get the current round, or null if no round is active. */
export function getCurrentRound(game: Game): Round | null {
    if (game.currentRound == null) return null;
    return game.rounds[game.currentRound] ?? null;
}

/** Get the current question, or null if no round is active. */
export function getCurrentQuestion(game: Game): Question | null {
    return getCurrentRound(game)?.question ?? null;
}

/** Get current question text split by spaces (for word reveal). Derived from current round; not stored. */
export function getRevealWords(game: Game): string[] {
    const q = getCurrentQuestion(game);
    return q ? q.text.trim().split(/\s+/).filter(Boolean) : [];
}

/** Get answers for the current round (one per player who answered, with playerId attached). */
export function getRoundAnswers(game: Game): (Answer & { playerId: string })[] {
    const round = getCurrentRound(game);
    if (!round) return [];
    const questionId = round.question.id;
    const result: (Answer & { playerId: string })[] = [];
    for (const user of game.users) {
        if (user.type !== "player") continue;
        const answer = user.answers.find((a) => a.questionId === questionId);
        if (answer) result.push({ ...answer, playerId: user.id });
    }
    return result;
}

/** Get all users who are players (not screens). */
export function getPlayers(game: Game): User[] {
    return game.users.filter((u) => u.type === "player");
}

/** Get all users who are screens. */
export function getScreens(game: Game): User[] {
    return game.users.filter((u) => u.type === "screen");
}

/** Get the current buzzer (first unevaluated buzzer), or null. */
export function getCurrentBuzzer(game: Game): (Answer & { playerId: string }) | null {
    return getRoundAnswers(game).find((a) => a.buzzed && a.evaluation === undefined) ?? null;
}

/** Get all answers from multiple choice selections. */
export function getSelectedOptions(game: Game): (Answer & { playerId: string })[] {
    return getRoundAnswers(game).filter(
        (a) => !a.buzzed && a.evaluation !== undefined
    );
}

/** Get total points for a player (derived: sum of answer points + extraPoints). */
export function getPlayerPoints(game: Game, playerId: string): number {
    const user = findUser(game, playerId);
    if (!user) return 0;
    const fromAnswers = user.answers.reduce((sum, a) => sum + getAnswerPoints(a, game.config), 0);
    return fromAnswers + (user.extraPoints ?? 0);
}


// ══════════════════════════════════════════════════════════════════════════════
// VIEW / UI GETTERS (pure; take game and optional context, return derived state)
// ══════════════════════════════════════════════════════════════════════════════

/** Get lobby state: players, screens, and whether game can start. */
export function getLobbyState(game: Game): LobbyState {
    const players = getPlayers(game);
    const screens = getScreens(game);
    return { players, screens, canStart: players.length > 0 };
}

/** Get scoreboard rows for the current game (null if no game, [] if no players). */
/** Check if there are any admin players in the room (screens don't count). */
export function hasAdminUsers(game: Game): boolean {
    return game.users.some(u => u.type === "player" && u.isAdmin);
}

/** Get the winner(s) with the highest score. Returns array in case of tie. */
export function getWinners(game: Game): User[] {
    const players = getPlayers(game);
    if (players.length === 0) return [];
    
    const scores = players.map(p => ({
        player: p,
        score: getPlayerPoints(game, p.id)
    }));
    
    const maxScore = Math.max(...scores.map(s => s.score));
    return scores.filter(s => s.score === maxScore).map(s => s.player);
}

/** Get detailed score breakdown for each player (used in GameOver). */
export function getPlayerScoreBreakdowns(game: Game): PlayerScoreBreakdown[] {
    const players = getPlayers(game);
    return players.map((player) => {
        const items: ScoreBreakdownItem[] = [];
        game.rounds.forEach((round, i) => {
            const answer = player.answers.find((a) => a.questionId === round.question.id);
            if (answer?.evaluation !== undefined) {
                items.push({
                    label: `R${i + 1}|${round.question.category.toUpperCase()}`,
                    answerGiven: answer.answerGiven || "(no answer)",
                    evaluation: answer.evaluation,
                    points: getAnswerPoints(answer, game.config),
                });
            }
        });
        const adjustment = findUser(game, player.id)?.extraPoints ?? 0;
        if (adjustment !== 0) {
            items.push({ label: "Score Adjustment", points: adjustment, isAdjustment: true });
        }
        return {
            player,
            items,
            totalPoints: getPlayerPoints(game, player.id),
            disconnected: isUserDisconnected(player),
        };
    }).sort((a, b) => b.totalPoints - a.totalPoints);
}

export function getScoreboardRows(game: Game): ScoreboardRowData[] | null {
    const players = getPlayers(game);
    if (players.length === 0) return [];

    const roundAnswers = getRoundAnswers(game);
    const currentBuzzer = getCurrentBuzzer(game);
    const question = getCurrentQuestion(game);
    const state = game.state;
    const isGivingAnswer = state === "GivingAnswer";
    const hideOptionSelections = state === "OptionsReveal";

    const answerMap = new Map(roundAnswers.map((a) => [a.playerId, a]));
    const buzzerOrder = roundAnswers.filter((a) => a.buzzed);
    const buzzPlaceByPlayer = new Map<string, number>(
        buzzerOrder.map((a, i) => [a.playerId, i + 1])
    );

    const sorted = [...players].sort((a, b) => {
        const aPoints = getPlayerPoints(game, a.id);
        const bPoints = getPlayerPoints(game, b.id);
        return bPoints - aPoints;
    });

    return sorted.map((player) => {
        const answer = answerMap.get(player.id);
        const showAsWaiting = hideOptionSelections && answer && !answer.buzzed;
        const buzzPlace = answer?.buzzed ? buzzPlaceByPlayer.get(player.id) : undefined;
        const rowAnswer = showAsWaiting ? undefined : answer;
        const hasSelectedOption =
            hideOptionSelections &&
            !!answer &&
            !answer.buzzed &&
            (answer.answerGiven != null && answer.answerGiven !== "");
        const disconnected = isUserDisconnected(player);
        const answerPoints = rowAnswer ? getAnswerPoints(rowAnswer, game.config) : 0;
        return {
            player,
            answer: rowAnswer,
            answerPoints,
            buzzPlace,
            isCurrent: currentBuzzer?.playerId === player.id,
            isGivingAnswer,
            scoringDone: isScoringDone(game),
            question,
            totalPoints: getPlayerPoints(game, player.id),
            hasSelectedOption: hasSelectedOption || undefined,
            disconnected,
        };
    });
}

const DEFAULT_ROUND_VIEW_STATE: RoundViewState = {
    inRound: false,
    state: null,
    questionVisible: false,
    optionsVisible: false,
    showPersistentOptions: false,
    persistentView: null,
};

/** Get round view state (for in-round UI). Returns default when game is null or not in round. */
export function getRoundViewState(game: Game | null): RoundViewState {
    if (!game || !isInRound(game)) return DEFAULT_ROUND_VIEW_STATE;
    const state = game.state;
    const questionVisible = isQuestionVisible(game);
    const optionsVisible = isOptionsRevealedThisRound(game);
    const persistentView: RoundViewState["persistentView"] =
        state === "OptionsReveal" ? "options" : state === "CorrectOptionReveal" ? "correct" : null;
    return {
        inRound: true,
        state,
        questionVisible,
        optionsVisible,
        showPersistentOptions: optionsVisible,
        persistentView,
    };
}

function getPlaceLabel(place: number): string {
    if (place === 1) return "1st";
    if (place === 2) return "2nd";
    if (place === 3) return "3rd";
    if (place >= 4) return `${place}th`;
    return "";
}

/** Get buzzer button state for a user (visible, alreadyBuzzed, placeLabel). */
export function getBuzzerButtonState(game: Game, userId: string | null): BuzzerButtonState {
    if (!userId) return { visible: false, alreadyBuzzed: false, placeLabel: "" };

    const currentBuzzer = getCurrentBuzzer(game);
    if (currentBuzzer?.playerId === userId) {
        return { visible: false, alreadyBuzzed: false, placeLabel: "" };
    }

    const roundAnswers = getRoundAnswers(game);
    const myBuzzAnswer = roundAnswers.find((a) => a.playerId === userId && a.buzzed);
    if (
        myBuzzAnswer &&
        (myBuzzAnswer.answerGiven != null || myBuzzAnswer.evaluation !== undefined)
    ) {
        return { visible: false, alreadyBuzzed: false, placeLabel: "" };
    }

    const buzzerOrder = roundAnswers.filter((a) => a.buzzed);
    const myIndex = buzzerOrder.findIndex((a) => a.playerId === userId);
    const alreadyBuzzed = myIndex >= 0;
    const place = alreadyBuzzed ? myIndex + 1 : 0;

    return {
        visible: true,
        alreadyBuzzed,
        placeLabel: getPlaceLabel(place),
    };
}

/** Get round label for header (current round index and total). null when not in a round. */
export function getRoundLabel(game: Game): RoundLabelState | null {
    if (game.currentRound == null || game.rounds.length === 0) return null;
    return { current: game.currentRound + 1, total: game.rounds.length };
}

/** Get user by id from game, or undefined. */
export function getCurrentUser(game: Game | null, userId: string | null): User | undefined {
    if (!game || !userId) return undefined;
    return game.users.find((u) => u.id === userId);
}

/** Get all commonly needed game data in one call (for useCurrentGame and similar). */
export function getCurrentGameData(game: Game): CurrentGameData {
    return {
        game,
        players: getPlayers(game),
        question: getCurrentQuestion(game),
        roundAnswers: getRoundAnswers(game),
        currentBuzzer: getCurrentBuzzer(game),
        selectedOptions: getSelectedOptions(game),
        state: game.state,
        revealIndex: game.revealIndex,
        revealWords: getRevealWords(game),
        inRound: isInRound(game),
        optionsRevealedThisRound: isOptionsRevealedThisRound(game),
        scoringDone: isScoringDone(game),
        questionVisible: isQuestionVisible(game),
        questionPhase: isQuestionPhase(game),
        getPoints: (playerId: string) => getPlayerPoints(game, playerId),
    };
}

/** Answer result view state (AnswerCorrect/AnswerWrong screens): last evaluated answer and correct answer. */
export function getAnswerResultViewState(
    currentGame: CurrentGameData | null
): { visible: boolean; answerGiven: string | undefined; correctAnswer: string | undefined } {
    if (!currentGame) return { visible: false, answerGiven: undefined, correctAnswer: undefined };
    const evaluated = currentGame.roundAnswers.filter(
        (a) => a.buzzed && a.evaluation !== undefined
    );
    const last = evaluated[evaluated.length - 1];
    const answerGiven = last?.answerGiven?.trim();
    const correctAnswer = currentGame.question?.answer;
    return { visible: true, answerGiven, correctAnswer };
}

// ══════════════════════════════════════════════════════════════════════════════
// INTERNAL HELPERS
// ══════════════════════════════════════════════════════════════════════════════

function findUser(game: Game, userId: string): User | undefined {
    return game.users.find((u) => u.id === userId);
}

function isUserDisconnected(user: User): boolean {
    return (user.connectionIds?.length ?? 0) === 0;
}

// ══════════════════════════════════════════════════════════════════════════════
// INTERNAL: ANSWER OPERATIONS
// ══════════════════════════════════════════════════════════════════════════════

function findUserAnswer(game: Game, playerId: string): Answer | undefined {
    const round = getCurrentRound(game);
    if (!round) return undefined;
    const user = findUser(game, playerId);
    return user?.answers.find((a) => a.questionId === round.question.id);
}

function hasAnswered(game: Game, playerId: string): boolean {
    return findUserAnswer(game, playerId) !== undefined;
}

function createBuzzAnswer(game: Game): Answer | null {
    const round = getCurrentRound(game);
    if (!round) return null;
    return {
        questionId: round.question.id,
        answerGiven: undefined,
        evaluation: undefined,
        buzzed: true,
    };
}

function createOptionAnswer(game: Game, answerGiven: string): Answer | null {
    const round = getCurrentRound(game);
    if (!round) return null;
    return {
        questionId: round.question.id,
        answerGiven,
        evaluation: undefined,
        buzzed: false,
    };
}

function updateAnswer(
    game: Game,
    playerId: string,
    updates: Partial<Pick<Answer, "answerGiven" | "evaluation">>
): boolean {
    const answer = findUserAnswer(game, playerId);
    if (!answer) return false;
    if (updates.answerGiven !== undefined) answer.answerGiven = updates.answerGiven;
    if (updates.evaluation !== undefined) answer.evaluation = updates.evaluation;
    return true;
}

function addAnswerToUser(game: Game, playerId: string, answer: Answer): boolean {
    const user = findUser(game, playerId);
    if (!user) return false;
    user.answers.push(answer);
    return true;
}

function upsertAnswerForUser(game: Game, playerId: string, answer: Answer): boolean {
    const user = findUser(game, playerId);
    if (!user) return false;
    const questionId = answer.questionId;
    const existingIndex = user.answers.findIndex((a) => a.questionId === questionId);
    if (existingIndex >= 0) {
        user.answers[existingIndex] = answer;
    } else {
        user.answers.push(answer);
    }
    return true;
}

// ══════════════════════════════════════════════════════════════════════════════
// INTERNAL: SCORING
// ══════════════════════════════════════════════════════════════════════════════

/** Points for an answer (derived from evaluation, buzzed, and config). Returns 0 if not yet evaluated. */
export function getAnswerPoints(answer: Answer, config: Config): number {
    if (answer.evaluation === undefined) return 0;
    const isCorrect = answer.evaluation === "correct";
    if (answer.buzzed) {
        return isCorrect ? config.correctBuzzPoints : config.wrongBuzzPoints;
    }
    return isCorrect ? config.correctOptionPoints : config.wrongOptionPoints;
}

// ══════════════════════════════════════════════════════════════════════════════
// MUTATIONS (State changes)
// ══════════════════════════════════════════════════════════════════════════════

/** Player buzzes in (adds them to the buzzer queue). */
export function addBuzzAnswer(game: Game, playerId: string): void {
    if (hasAnswered(game, playerId)) return;
    const answer = createBuzzAnswer(game);
    if (answer) addAnswerToUser(game, playerId, answer);
}

/** Set the text answer given by a buzzer player. */
export function setAnswerGiven(game: Game, playerId: string, text: string): void {
    updateAnswer(game, playerId, { answerGiven: text });
}

/** Set the evaluation (correct/wrong) for a buzzer player. */
export function setEvaluation(game: Game, playerId: string, evaluation: Evaluation): void {
    updateAnswer(game, playerId, { evaluation });
}

/** Player selects a multiple choice option (evaluation stays undefined until CorrectOptionReveal). */
export function addOptionAnswer(game: Game, playerId: string, answerGiven: string): void {
    const answer = createOptionAnswer(game, answerGiven);
    if (answer) upsertAnswerForUser(game, playerId, answer);
}

/** Set evaluation for all option answers in the current round (call when entering CorrectOptionReveal). */
export function setOptionEvaluations(game: Game): void {
    const round = getCurrentRound(game);
    if (!round) return;
    const correctAnswer = round.question.answer;
    const questionId = round.question.id;
    for (const user of game.users) {
        if (user.type !== "player") continue;
        const answer = user.answers.find((a) => a.questionId === questionId);
        if (!answer || answer.buzzed) continue;
        answer.evaluation = answer.answerGiven === correctAnswer ? "correct" : "wrong";
    }
}


/** Clear all answers and reset extraPoints (for game reset). */
export function resetAllAnswers(game: Game): void {
    for (const user of game.users) {
        user.answers = [];
        user.extraPoints = 0;
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// ADMIN: user management (called from machine handlers)
// ══════════════════════════════════════════════════════════════════════════════

/** Set a user's display name. */
export function userSetName(game: Game, userId: string, name: string): void {
    const user = findUser(game, userId);
    if (user) user.name = name.trim();
}

/** Toggle a user's admin flag (works for both players and screens). */
export function userSetAdmin(game: Game, userId: string): void {
    const user = findUser(game, userId);
    if (user) user.isAdmin = !user.isAdmin;
}

/** Set a player's displayed score by setting extraPoints so total = desiredScore. */
export function userSetScore(game: Game, playerId: string, desiredScore: number): void {
    const user = findUser(game, playerId);
    if (!user) return;
    const fromAnswers = user.answers.reduce((sum, a) => sum + getAnswerPoints(a, game.config), 0);
    user.extraPoints = Math.round(desiredScore) - fromAnswers;
}

// ══════════════════════════════════════════════════════════════════════════════
// HELPERS (Round flow and word reveal)
// ══════════════════════════════════════════════════════════════════════════════

/** Check if all players have buzzed in. */
function allPlayersInBuzzerList(game: Game): boolean {
    const players = getPlayers(game);
    const roundAnswers = getRoundAnswers(game);
    return players.every((p) => roundAnswers.some((a) => a.playerId === p.id));
}

/** Determine next state after a wrong answer or skip. */
export function resolveNextAfterWrongOrSkip(game: Game): void {
    if (getCurrentBuzzer(game) !== null) {
        game.state = "GivingAnswer";
        return;
    }
    if (allPlayersInBuzzerList(game)) {
        game.state = "AnswerReveal";
        return;
    }
    game.state = "Questioning";
}

/** Advances word reveal by one, or transitions to QuestioningComplete when done. */
export function tickWordReveal(game: Game): boolean {
    const words = getRevealWords(game);
    if (game.revealIndex + 1 < words.length) {
        game.revealIndex++;
        return true;
    }
    game.state = "QuestioningComplete";
    return true;
}

/** Initialize word reveal for the current question (reset index; words are derived). */
export function initReveal(game: Game): void {
    game.revealIndex = -1;
}

/** Transition to Lobby after completing a round. Call after scoring. */
export function finishRoundToLobby(game: Game): void {
    game.state = "Lobby";
}

// ══════════════════════════════════════════════════════════════════════════════
// STATE TAG HELPERS
// ══════════════════════════════════════════════════════════════════════════════

/**
 * Checks if a state has a specific tag.
 */
function hasTag(state: State, tag: string): boolean {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const s = (MACHINE as any)[state];
    return s?._tags?.includes(tag) ?? false;
}

export function isQuestionVisible(game: Game): boolean {
    // Originally meant "Not pre-question"
    return !hasTag(game.state, "pre-question");
}

export function isScoringDone(game: Game): boolean {
    return hasTag(game.state, "scoring-done");
}

export function isQuestionPhase(game: Game): boolean {
    return hasTag(game.state, "question-phase");
}

export function isInRound(game: Game): boolean {
    return hasTag(game.state, "in-round");
}

/** True when options have been revealed this round (derived: we're in OptionsReveal or CorrectOptionReveal). */
export function isOptionsRevealedThisRound(game: Game): boolean {
    return game.state === "OptionsReveal" || game.state === "CorrectOptionReveal";
}
