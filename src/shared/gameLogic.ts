/**
 * Game Logic - All getters, mutations, and helpers in one place.
 * 
 * This is the single source of truth for all game state operations.
 * Import from here (via shared/index.ts) for any game logic needs.
 */

import type { State, Game, Round, Answer, User, Question, Evaluation, Config } from "./types";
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

/** Get answers for the current round. */
export function getRoundAnswers(game: Game): Answer[] {
    return getCurrentRound(game)?.answers ?? [];
}

/** Get all users who are players (not screens). */
export function getPlayers(game: Game): User[] {
    return game.users.filter((u) => u.type === "player");
}



/** Get the current buzzer (first unevaluated buzzer), or null. */
export function getCurrentBuzzer(game: Game): Answer | null {
    return (
        getRoundAnswers(game).find((a) => a.buzzed && a.evaluation === undefined) ??
        null
    );
}

/** Get all answers from multiple choice selections. */
export function getSelectedOptions(game: Game): Answer[] {
    return getRoundAnswers(game).filter(
        (a) => !a.buzzed && a.evaluation !== undefined
    );
}

/** Get total points for a player across all rounds (uses pointsOverride if set). */
export function getPlayerPoints(game: Game, playerId: string): number {
    const override = game.pointsOverride?.[playerId];
    if (typeof override === "number") return override;
    const allAnswers = game.rounds.flatMap((r) => r.answers);
    return allAnswers
        .filter((a) => a.playerId === playerId)
        .reduce((total, a) => total + a.pointsGiven, 0);
}

// ══════════════════════════════════════════════════════════════════════════════
// INTERNAL: ANSWER OPERATIONS
// ══════════════════════════════════════════════════════════════════════════════

function findAnswer(game: Game, playerId: string): Answer | undefined {
    return getCurrentRound(game)?.answers.find((a) => a.playerId === playerId);
}

function hasAnswered(game: Game, playerId: string): boolean {
    return findAnswer(game, playerId) !== undefined;
}

function findAnswerIndex(game: Game, playerId: string): number {
    return getCurrentRound(game)?.answers.findIndex((a) => a.playerId === playerId) ?? -1;
}

function createBuzzAnswer(game: Game, playerId: string): Answer | null {
    const round = getCurrentRound(game);
    if (!round) return null;
    return {
        questionId: round.question.id,
        playerId,
        answerGiven: undefined,
        evaluation: undefined,
        pointsGiven: 0,
        buzzed: true,
    };
}

function createOptionAnswer(
    game: Game,
    playerId: string,
    answerGiven: string,
    evaluation: Evaluation
): Answer | null {
    const round = getCurrentRound(game);
    if (!round) return null;
    return {
        questionId: round.question.id,
        playerId,
        answerGiven,
        evaluation,
        pointsGiven: 0,
        buzzed: false,
    };
}

function updateAnswer(
    game: Game,
    playerId: string,
    updates: Partial<Pick<Answer, "answerGiven" | "evaluation" | "pointsGiven">>
): boolean {
    const answer = findAnswer(game, playerId);
    if (!answer) return false;
    if (updates.answerGiven !== undefined) answer.answerGiven = updates.answerGiven;
    if (updates.evaluation !== undefined) answer.evaluation = updates.evaluation;
    if (updates.pointsGiven !== undefined) answer.pointsGiven = updates.pointsGiven;
    return true;
}

function addAnswerToRound(game: Game, answer: Answer): boolean {
    const round = getCurrentRound(game);
    if (!round) return false;
    round.answers.push(answer);
    return true;
}

function upsertAnswer(game: Game, answer: Answer): boolean {
    const round = getCurrentRound(game);
    if (!round) return false;
    const existingIndex = findAnswerIndex(game, answer.playerId);
    if (existingIndex >= 0) {
        round.answers[existingIndex] = answer;
    } else {
        round.answers.push(answer);
    }
    return true;
}

// ══════════════════════════════════════════════════════════════════════════════
// INTERNAL: SCORING
// ══════════════════════════════════════════════════════════════════════════════

function calculatePoints(answer: Answer, config: Config): number {
    if (answer.evaluation === undefined) return 0;
    const isCorrect = answer.evaluation === "correct";
    if (answer.buzzed) {
        return isCorrect ? config.correctBuzzPoints : config.wrongBuzzPoints;
    } else {
        return isCorrect ? config.correctOptionPoints : config.wrongOptionPoints;
    }
}

function applyPointsToAnswers(answers: Answer[], config: Config): void {
    for (const answer of answers) {
        answer.pointsGiven = calculatePoints(answer, config);
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// MUTATIONS (State changes)
// ══════════════════════════════════════════════════════════════════════════════

/** Player buzzes in (adds them to the buzzer queue). */
export function addBuzzAnswer(game: Game, playerId: string): void {
    if (hasAnswered(game, playerId)) return;
    const answer = createBuzzAnswer(game, playerId);
    if (answer) addAnswerToRound(game, answer);
}

/** Set the text answer given by a buzzer player. */
export function setAnswerGiven(game: Game, playerId: string, text: string): void {
    updateAnswer(game, playerId, { answerGiven: text });
}

/** Set the evaluation (correct/wrong) for a buzzer player. */
export function setEvaluation(game: Game, playerId: string, evaluation: Evaluation): void {
    updateAnswer(game, playerId, { evaluation });
}

/** Player selects a multiple choice option. */
export function addOptionAnswer(game: Game, playerId: string, answerGiven: string): void {
    const round = getCurrentRound(game);
    if (!round) return;
    const isCorrect = round.question.answer === answerGiven;
    const evaluation: Evaluation = isCorrect ? "correct" : "wrong";
    const answer = createOptionAnswer(game, playerId, answerGiven, evaluation);
    if (answer) upsertAnswer(game, answer);
}

/** Apply points to all answers in the current round based on config. */
export function givePoints(game: Game): void {
    const round = getCurrentRound(game);
    if (!round) return;
    applyPointsToAnswers(round.answers, game.config);
}

/** Clear all answers from all rounds (for game reset). */
export function resetAllAnswers(game: Game): void {
    for (const round of game.rounds) {
        round.answers = [];
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// ADMIN: user management (called from machine handlers)
// ══════════════════════════════════════════════════════════════════════════════

/** Remove a user from the room (game state only; server must close connection). */
export function userKick(game: Game, userId: string): void {
    game.users = game.users.filter((u) => u.id !== userId);
    if (game.pointsOverride) {
        delete game.pointsOverride[userId];
    }
}

/** Set a user's display name. */
export function userSetName(game: Game, userId: string, name: string): void {
    const user = game.users.find((u) => u.id === userId);
    if (user) user.name = name.trim();
}

/** Toggle a user's admin flag. */
export function userSetAdmin(game: Game, userId: string): void {
    const user = game.users.find((u) => u.id === userId);
    if (user && user.type === "player") user.isAdmin = !user.isAdmin;
}

/** Set a player's score override (total points). */
export function userSetScore(game: Game, playerId: string, points: number): void {
    if (!game.pointsOverride) game.pointsOverride = {};
    const value = Math.max(0, Math.round(points));
    if (value === 0) {
        delete game.pointsOverride[playerId];
        if (Object.keys(game.pointsOverride).length === 0) delete game.pointsOverride;
    } else {
        game.pointsOverride[playerId] = value;
    }
}

// ══════════════════════════════════════════════════════════════════════════════
// HELPERS (Round flow and word reveal)
// ══════════════════════════════════════════════════════════════════════════════

/** Check if all players have buzzed in. */
function allPlayersInBuzzerList(game: Game): boolean {
    const players = getPlayers(game);
    const answers = getRoundAnswers(game);
    return players.every((p) => answers.some((a) => a.playerId === p.id));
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
    game.revealPaused = false;
}

/** Advances word reveal by one, or transitions to QuestioningComplete when done. */
export function tickWordReveal(game: Game): boolean {
    if (game.revealPaused) return false;
    if (game.revealIndex + 1 < game.revealWords.length) {
        game.revealIndex++;
        return true;
    }
    game.state = "QuestioningComplete";
    return true;
}

/** Initialize word reveal for the current question. */
export function initReveal(game: Game): void {
    const q =
        game.currentRound != null
            ? game.rounds[game.currentRound]?.question
            : null;
    game.revealWords = q ? q.text.split(/\s+/) : [];
    game.revealIndex = -1;
    game.revealPaused = false;
}

/** Transition to next round (CategoryReveal) or GameOver. Call after scoring. */
export function finishRoundToNextOrGameOver(game: Game): void {
    if (
        game.currentRound !== null &&
        game.currentRound < game.rounds.length - 1
    ) {
        game.currentRound++;
        game.optionsRevealedThisRound = false;
        game.state = "CategoryReveal";
    } else {
        game.state = "GameOver";
    }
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
