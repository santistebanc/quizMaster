import { useMemo } from "react";
import { useCurrentGame } from "./useCurrentGame";

function getLastEvaluatedAnswerGiven(
  roundAnswers: {
    buzzed?: boolean;
    evaluation?: string;
    answerGiven?: string;
  }[]
): string | undefined {
  const evaluated = roundAnswers.filter(
    (a) => a.buzzed && a.evaluation !== undefined
  );
  const last = evaluated[evaluated.length - 1];
  return last?.answerGiven?.trim();
}

export interface UseAnswerResultViewResult {
  visible: boolean;
  answerGiven: string | undefined;
  correctAnswer: string | undefined;
}

export function useAnswerResultView(): UseAnswerResultViewResult {
  const currentGame = useCurrentGame();

  return useMemo(() => {
    if (!currentGame) {
      return { visible: false, answerGiven: undefined, correctAnswer: undefined };
    }
    const answerGiven = getLastEvaluatedAnswerGiven(currentGame.roundAnswers);
    const correctAnswer = currentGame.question?.answer;
    return {
      visible: true,
      answerGiven,
      correctAnswer,
    };
  }, [currentGame]);
}
