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
import type { GameState, RoundState, QuestionSubState } from "../shared/states";
import {
  isScoringDone as checkScoringDone,
  isQuestionVisible as checkQuestionVisible,
  isQuestionPhase as checkQuestionPhase,
  getQuestionSubState,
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
  questionSubState: QuestionSubState | null;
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
  const { game, gameState, roundState } = useGame();
  if (!game) return null;

  return {
    game,
    players: getPlayers(game),
    question: getCurrentQuestion(game),
    roundAnswers: getRoundAnswers(game),
    currentBuzzer: getCurrentBuzzer(game),
    selectedOptions: getSelectedOptions(game),
    gameState: gameState as GameState,
    roundState: roundState as RoundState | null,
    questionSubState: getQuestionSubState(roundState),
    scoringDone: checkScoringDone(roundState),
    questionVisible: checkQuestionVisible(roundState),
    questionPhase: checkQuestionPhase(roundState),
    getPoints: (playerId: string) => getPlayerPoints(game, playerId),
  };
}
