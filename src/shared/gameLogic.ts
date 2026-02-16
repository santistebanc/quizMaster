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

/** Get answers for the current round. */
export function getRoundAnswers(game: Game): Answer[] {
    return getCurrentRound(game)?.answers ?? [];
}

/** Get all users who are players (not screens). */
export function getPlayers(game: Game): User[] {
    return game.users.filter((u) => u.type === "player");
}

/** All player IDs that have at least one answer in any round. */
function getParticipantPlayerIds(game: Game): Set<string> {
    const ids = new Set<string>();
    for (const round of game.rounds) {
        for (const a of round.answers) {
            ids.add(a.playerId);
        }
    }
    return ids;
}

/** Players (current) plus past participants who have entries in answers. Used for scoreboard. */
export function getPlayersIncludingPast(game: Game): User[] {
    const currentPlayers = getPlayers(game);
    const participantIds = getParticipantPlayerIds(game);
    const currentIds = new Set(currentPlayers.map((p) => p.id));
    const past = game.pastParticipants ?? {};
    const pastPlayers: User[] = [];
    for (const id of participantIds) {
        if (!currentIds.has(id) && past[id]) {
            pastPlayers.push(past[id]);
        }
    }
    return [...currentPlayers, ...pastPlayers];
}

/** Get all users who are screens. */
export function getScreens(game: Game): User[] {
    return game.users.filter((u) => u.type === "screen");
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

/** Get total points for a player across all rounds (with adjustment if set). */
export function getPlayerPoints(game: Game, playerId: string): number {
    const allAnswers = game.rounds.flatMap((r) => r.answers);
    const earnedPoints = allAnswers
        .filter((a) => a.playerId === playerId)
        .reduce((total, a) => total + a.pointsGiven, 0);
    
    // Add any point adjustment (delta)
    const adjustment = game.pointsOverride?.[playerId];
    return earnedPoints + (adjustment ?? 0);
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
    const players = getPlayersIncludingPast(game);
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
    const players = getPlayersIncludingPast(game);
    
    return players.map(player => {
        const items: ScoreBreakdownItem[] = [];
        
        // Add items for each round
        for (let i = 0; i < game.rounds.length; i++) {
            const round = game.rounds[i];
            const answer = round.answers.find(a => a.playerId === player.id);
            
            if (answer && answer.evaluation !== undefined) {
                items.push({
                    label: `R${i + 1}|${round.question.category.toUpperCase()}`,
                    answerGiven: answer.answerGiven || "(no answer)",
                    evaluation: answer.evaluation,
                    points: answer.pointsGiven,
                });
            }
        }
        
        // Add adjustment item if it exists
        const adjustment = game.pointsOverride?.[player.id];
        if (adjustment !== undefined && adjustment !== 0) {
            items.push({
                label: "Score Adjustment",
                points: adjustment,
                isAdjustment: true,
            });
        }
        
        const totalPoints = getPlayerPoints(game, player.id);
        const disconnected = !game.users.some((u) => u.id === player.id);
        return {
            player,
            items,
            totalPoints,
            disconnected,
        };
    }).sort((a, b) => b.totalPoints - a.totalPoints);
}

export function getScoreboardRows(game: Game): ScoreboardRowData[] | null {
    const players = getPlayersIncludingPast(game);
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
        const aAnswer = answerMap.get(a.id);
        const bAnswer = answerMap.get(b.id);
        const aIsCurrent = currentBuzzer?.playerId === a.id;
        const bIsCurrent = currentBuzzer?.playerId === b.id;
        if (aIsCurrent && !bIsCurrent) return -1;
        if (bIsCurrent && !aIsCurrent) return 1;
        if (aAnswer && !bAnswer) return -1;
        if (bAnswer && !aAnswer) return 1;
        return 0;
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
            answer.answerGiven != null &&
            answer.answerGiven !== "";
        const disconnected = !game.users.some((u) => u.id === player.id);
        return {
            player,
            answer: rowAnswer,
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

/** Get round view state (for in-round UI). Returns default when not in round. */
export function getRoundViewState(game: Game): RoundViewState {
    const inRound = isInRound(game);
    if (!inRound) {
        return {
            inRound: false,
            state: null,
            questionVisible: false,
            optionsVisible: false,
            showPersistentOptions: false,
            persistentView: null,
        };
    }
    const state = game.state;
    const questionVisible = isQuestionVisible(game);
    const optionsRevealedThisRound = game.optionsRevealedThisRound ?? false;
    const optionsVisible =
        optionsRevealedThisRound &&
        (state === "OptionsReveal" || state === "CorrectOptionReveal");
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
        revealWords: game.revealWords,
        inRound: isInRound(game),
        optionsRevealedThisRound: game.optionsRevealedThisRound ?? false,
        scoringDone: isScoringDone(game),
        questionVisible: isQuestionVisible(game),
        questionPhase: isQuestionPhase(game),
        getPoints: (playerId: string) => getPlayerPoints(game, playerId),
    };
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
    // Point adjustments are kept and applied on top of earned points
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

/** Toggle a user's admin flag (works for both players and screens). */
export function userSetAdmin(game: Game, userId: string): void {
    const user = game.users.find((u) => u.id === userId);
    if (user) user.isAdmin = !user.isAdmin;
}

/** Set a player's score by adjusting their earned points with a delta. */
export function userSetScore(game: Game, playerId: string, desiredScore: number): void {
    if (!game.pointsOverride) game.pointsOverride = {};
    
    // Calculate current earned points (without adjustment)
    const earnedPoints = game.rounds.reduce((sum, r) => {
        const answer = r.answers.find((a) => a.playerId === playerId);
        return sum + (answer?.pointsGiven ?? 0);
    }, 0);
    
    // Calculate the adjustment needed to reach desired score
    const adjustment = Math.round(desiredScore) - earnedPoints;
    
    // If no adjustment needed, remove any existing adjustment
    if (adjustment === 0) {
        delete game.pointsOverride[playerId];
        if (Object.keys(game.pointsOverride).length === 0) delete game.pointsOverride;
    } else {
        // Store the adjustment (delta), not the absolute score
        game.pointsOverride[playerId] = adjustment;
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

/** Transition to Lobby after completing a round. Call after scoring. */
export function finishRoundToLobby(game: Game): void {
    game.optionsRevealedThisRound = false;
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
