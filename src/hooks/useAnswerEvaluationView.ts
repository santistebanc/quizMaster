import { useMemo } from "react";
import { useCurrentGame } from "./useCurrentGame";

export interface UseAnswerEvaluationViewResult {
  visible: boolean;
  answerGiven: string | null;
}

export function useAnswerEvaluationView(): UseAnswerEvaluationViewResult {
  const currentGame = useCurrentGame();

  return useMemo(() => {
    if (!currentGame) return { visible: false, answerGiven: null };
    const answerGiven = currentGame.currentBuzzer?.answerGiven?.trim() ?? null;
    return {
      visible: Boolean(answerGiven),
      answerGiven,
    };
  }, [currentGame]);
}
