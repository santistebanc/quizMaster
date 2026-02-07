import { useGame } from "../GameContext";
import type { Game, User, Question, Answer } from "../shared/types";
import {
  getPlayers,
  getCurrentQuestion,
  getRoundAnswers,
  getCurrentBuzzer,
  getPlayerPoints,
  getSelectedOptions,
} from "../shared/gameLogic";
import type { GameState, RoundState } from "../shared/states";
import {
  isScoringDone as checkScoringDone,
  isQuestionVisible as checkQuestionVisible,
  isQuestionPhase as checkQuestionPhase,
} from "../shared/states";

export interface CurrentGameData {
  game: Game;
  players: User[];
  question: Question | null;
  roundAnswers: Answer[];
  currentBuzzer: Answer | null;
  selectedOptions: Answer[];
  gameState: GameState;
  roundState: RoundState | null;
  revealIndex: number;
  revealWords: string[];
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

  const { gameState, roundState } = game;

  return {
    game,
    players: getPlayers(game),
    question: getCurrentQuestion(game),
    roundAnswers: getRoundAnswers(game),
    currentBuzzer: getCurrentBuzzer(game),
    selectedOptions: getSelectedOptions(game),
    gameState,
    roundState,
    revealIndex: game.revealIndex,
    revealWords: game.revealWords,
    scoringDone: checkScoringDone(roundState),
    questionVisible: checkQuestionVisible(roundState),
    questionPhase: checkQuestionPhase(roundState),
    getPoints: (playerId: string) => getPlayerPoints(game, playerId),
  };
}
