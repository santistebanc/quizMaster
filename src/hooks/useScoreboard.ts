import { useMemo } from "react";
import { useCurrentGame } from "./useCurrentGame";
import { STATE } from "../shared";
import type { User, Answer, Question } from "../shared";

export interface ScoreboardRowData {
  player: User;
  answer: Answer | undefined;
  buzzPlace: number | undefined;
  isCurrent: boolean;
  isGivingAnswer: boolean;
  scoringDone: boolean;
  question: Question | null;
  totalPoints: number;
}

export interface UseScoreboardResult {
  rows: ScoreboardRowData[] | null;
}

export function useScoreboard(): UseScoreboardResult {
  const currentGame = useCurrentGame();

  const rows = useMemo(() => {
    if (!currentGame) return null;
    if (currentGame.players.length === 0) return [];

    const {
      players,
      roundAnswers,
      currentBuzzer,
      question,
      state,
      scoringDone,
      getPoints,
    } = currentGame;

    const answerMap = new Map(roundAnswers.map((a) => [a.playerId, a]));
    const buzzerOrder = roundAnswers.filter((a) => a.buzzed);
    const buzzPlaceByPlayer = new Map<string, number>(
      buzzerOrder.map((a, i) => [a.playerId, i + 1])
    );
    const isGivingAnswer = state === STATE.GivingAnswer;
    const hideOptionSelections = state === STATE.OptionsReveal;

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
      const showAsWaiting =
        hideOptionSelections && answer && !answer.buzzed;
      const buzzPlace = answer?.buzzed
        ? buzzPlaceByPlayer.get(player.id)
        : undefined;
      const rowAnswer = showAsWaiting ? undefined : answer;

      return {
        player,
        answer: rowAnswer,
        buzzPlace,
        isCurrent: currentBuzzer?.playerId === player.id,
        isGivingAnswer,
        scoringDone,
        question,
        totalPoints: getPoints(player.id),
      };
    });
  }, [currentGame]);

  return { rows };
}
