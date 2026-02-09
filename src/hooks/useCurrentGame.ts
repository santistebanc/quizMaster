import { useGame } from "../GameContext";
import type { Game, User, Question, Answer, State } from "../shared";
import {
  getPlayers,
  getCurrentQuestion,
  getRoundAnswers,
  getCurrentBuzzer,
  getPlayerPoints,
  getSelectedOptions,
  isScoringDone as checkScoringDone,
  isQuestionVisible as checkQuestionVisible,
  isQuestionPhase as checkQuestionPhase,
  isInRound as checkIsInRound,
} from "../shared";

// ── Full Game Data Hook ─────────────────────────────

export interface CurrentGameData {
  game: Game;
  players: User[];
  question: Question | null;
  roundAnswers: Answer[];
  currentBuzzer: Answer | null;
  selectedOptions: Answer[];
  /** The unified game state. */
  state: State;
  revealIndex: number;
  revealWords: string[];
  /** Whether we're currently in a round. */
  inRound: boolean;
  /** True if options were revealed this round (OptionsReveal was entered). */
  optionsRevealedThisRound: boolean;
  scoringDone: boolean;
  questionVisible: boolean;
  questionPhase: boolean;
  getPoints: (playerId: string) => number;
}

/**
 * Returns all commonly needed game data in one call,
 * or null if the game isn't loaded yet.
 */
export function useCurrentGame(): CurrentGameData | null {
  const { game } = useGame();
  if (!game) return null;

  const { state } = game;

  return {
    game,
    players: getPlayers(game),
    question: getCurrentQuestion(game),
    roundAnswers: getRoundAnswers(game),
    currentBuzzer: getCurrentBuzzer(game),
    selectedOptions: getSelectedOptions(game),
    state,
    revealIndex: game.revealIndex,
    revealWords: game.revealWords,
    inRound: checkIsInRound(game),
    optionsRevealedThisRound: game.optionsRevealedThisRound ?? false,
    scoringDone: checkScoringDone(game),
    questionVisible: checkQuestionVisible(game),
    questionPhase: checkQuestionPhase(game),
    getPoints: (playerId: string) => getPlayerPoints(game, playerId),
  };
}

// ── Focused Selectors (for components that only need one value) ───

/** Get just the state. */
export function useState(): State | null {
  const { game } = useGame();
  return game?.state ?? null;
}

/** Get just the players list. */
export function usePlayers(): User[] {
  const { game } = useGame();
  return game ? getPlayers(game) : [];
}

/** Get just the current question. */
export function useQuestion(): Question | null {
  const { game } = useGame();
  return game ? getCurrentQuestion(game) : null;
}

/** Get a function to look up player points. */
export function usePlayerPoints(): (playerId: string) => number {
  const { game } = useGame();
  return (playerId: string) => (game ? getPlayerPoints(game, playerId) : 0);
}
