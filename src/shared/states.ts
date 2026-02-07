import type { GameEvent, RoundEvent } from "./protocol";

// ── Game States ─────────────────────────────────────

export type GameState =
  | "Lobby"
  | "PlayingRound"
  | "RoundComplete"
  | "GameOver";

export const GAME_STATE = {
  Lobby: "Lobby",
  PlayingRound: "PlayingRound",
  RoundComplete: "RoundComplete",
  GameOver: "GameOver",
} as const satisfies Record<string, GameState>;

// ── Round States ────────────────────────────────────

export type RoundState =
  | "IntroScreen"
  | "CategoryReveal"
  | "Questioning"
  | "GivingAnswer"
  | "AnswerEvaluation"
  | "AnswerCorrect"
  | "AnswerWrong"
  | "OptionsReveal"
  | "SelectedOptionsReveal"
  | "CorrectOptionReveal"
  | "AnswerReveal"
  | "Scoring"
  | "FinishedRound";

export const ROUND_STATE = {
  IntroScreen: "IntroScreen",
  CategoryReveal: "CategoryReveal",
  Questioning: "Questioning",
  GivingAnswer: "GivingAnswer",
  AnswerEvaluation: "AnswerEvaluation",
  AnswerCorrect: "AnswerCorrect",
  AnswerWrong: "AnswerWrong",
  OptionsReveal: "OptionsReveal",
  SelectedOptionsReveal: "SelectedOptionsReveal",
  CorrectOptionReveal: "CorrectOptionReveal",
  AnswerReveal: "AnswerReveal",
  Scoring: "Scoring",
  FinishedRound: "FinishedRound",
} as const satisfies Record<string, RoundState>;

// ── Question-Phase States ───────────────────────────

export const QUESTION_PHASE_STATES = new Set<RoundState>([
  ROUND_STATE.Questioning,
  ROUND_STATE.GivingAnswer,
  ROUND_STATE.AnswerEvaluation,
  ROUND_STATE.AnswerCorrect,
  ROUND_STATE.AnswerWrong,
]);

// ── Admin Event Maps (strongly typed) ───────────────

type EventType = GameEvent["type"] | RoundEvent["type"];

export const ROUND_STATE_EVENTS: Partial<Record<RoundState, EventType[]>> = {
  [ROUND_STATE.IntroScreen]: ["introTimeout"],
  [ROUND_STATE.CategoryReveal]: ["categoryTimeout"],
  [ROUND_STATE.Questioning]: ["wordTimeout"],
  [ROUND_STATE.GivingAnswer]: ["wordTimeout"],
  [ROUND_STATE.AnswerEvaluation]: [
    "evaluateCorrect",
    "evaluateWrong",
    "skipEvaluation",
  ],
  [ROUND_STATE.AnswerCorrect]: ["goToScoring"],
  [ROUND_STATE.AnswerWrong]: ["nextBuzzer"],
  [ROUND_STATE.OptionsReveal]: ["optionsTimeout"],
  [ROUND_STATE.SelectedOptionsReveal]: ["selectedOptionsTimeout"],
  [ROUND_STATE.CorrectOptionReveal]: ["correctOptionTimeout"],
  [ROUND_STATE.AnswerReveal]: ["goToScoring"],
  [ROUND_STATE.Scoring]: ["finishRound"],
};

export const GAME_STATE_EVENTS: Partial<Record<GameState, EventType[]>> = {
  [GAME_STATE.RoundComplete]: ["nextRound", "resetGame"],
  [GAME_STATE.GameOver]: ["resetGame"],
  [GAME_STATE.PlayingRound]: ["resetGame"],
};

// ── Derived Helpers ─────────────────────────────────

const PRE_QUESTION_STATES = new Set<RoundState>([
  ROUND_STATE.IntroScreen,
  ROUND_STATE.CategoryReveal,
]);

const SCORING_DONE_STATES = new Set<RoundState>([
  ROUND_STATE.Scoring,
  ROUND_STATE.FinishedRound,
  ROUND_STATE.CorrectOptionReveal,
  ROUND_STATE.SelectedOptionsReveal,
]);

export function isQuestionVisible(roundState: RoundState | null): boolean {
  if (!roundState) return false;
  return !PRE_QUESTION_STATES.has(roundState);
}

export function isScoringDone(roundState: RoundState | null): boolean {
  if (!roundState) return false;
  return SCORING_DONE_STATES.has(roundState);
}

export function isQuestionPhase(roundState: RoundState | null): boolean {
  if (!roundState) return false;
  return QUESTION_PHASE_STATES.has(roundState);
}
