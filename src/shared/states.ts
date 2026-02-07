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

export type QuestionSubState =
  | "Questioning"
  | "GivingAnswer"
  | "AnswerEvaluation"
  | "AnswerCorrect"
  | "AnswerWrong";

export type RoundState =
  | "IntroScreen"
  | "CategoryReveal"
  | `QuestionPhase.${QuestionSubState}`
  | "OptionsReveal"
  | "SelectedOptionsReveal"
  | "CorrectOptionReveal"
  | "AnswerReveal"
  | "Scoring"
  | "FinishedRound";

export const ROUND_STATE = {
  IntroScreen: "IntroScreen",
  CategoryReveal: "CategoryReveal",
  Questioning: "QuestionPhase.Questioning",
  GivingAnswer: "QuestionPhase.GivingAnswer",
  AnswerEvaluation: "QuestionPhase.AnswerEvaluation",
  AnswerCorrect: "QuestionPhase.AnswerCorrect",
  AnswerWrong: "QuestionPhase.AnswerWrong",
  OptionsReveal: "OptionsReveal",
  SelectedOptionsReveal: "SelectedOptionsReveal",
  CorrectOptionReveal: "CorrectOptionReveal",
  AnswerReveal: "AnswerReveal",
  Scoring: "Scoring",
  FinishedRound: "FinishedRound",
} as const satisfies Record<string, RoundState>;

// ── Admin Event Maps ────────────────────────────────

export const ROUND_STATE_EVENTS: Partial<Record<RoundState, string[]>> = {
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

export const GAME_STATE_EVENTS: Partial<Record<GameState, string[]>> = {
  [GAME_STATE.RoundComplete]: ["nextRound", "resetGame"],
  [GAME_STATE.GameOver]: ["resetGame"],
  [GAME_STATE.PlayingRound]: ["resetGame"],
};

// ── Derived Helpers ─────────────────────────────────

const PRE_QUESTION_STATES = new Set<string>([
  ROUND_STATE.IntroScreen,
  ROUND_STATE.CategoryReveal,
]);

const SCORING_DONE_STATES = new Set<string>([
  ROUND_STATE.Scoring,
  ROUND_STATE.FinishedRound,
  ROUND_STATE.CorrectOptionReveal,
  ROUND_STATE.SelectedOptionsReveal,
]);

export function isQuestionVisible(roundState: string | null): boolean {
  if (!roundState) return false;
  return !PRE_QUESTION_STATES.has(roundState);
}

export function isScoringDone(roundState: string | null): boolean {
  if (!roundState) return false;
  return SCORING_DONE_STATES.has(roundState);
}

export function isQuestionPhase(roundState: string | null): boolean {
  if (!roundState) return false;
  return roundState.startsWith("QuestionPhase.");
}

export function getQuestionSubState(
  roundState: string | null
): QuestionSubState | null {
  if (!roundState || !roundState.startsWith("QuestionPhase.")) return null;
  return roundState.replace("QuestionPhase.", "") as QuestionSubState;
}
