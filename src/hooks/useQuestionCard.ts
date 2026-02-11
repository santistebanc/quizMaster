import { useMemo } from "react";
import { useCurrentGame } from "./useCurrentGame";

export interface UseQuestionCardResult {
  visible: boolean;
  category: string;
  text: string;
  showWordReveal: boolean;
}

export function useQuestionCard(): UseQuestionCardResult {
  const currentGame = useCurrentGame();

  return useMemo(() => {
    if (!currentGame?.question) {
      return {
        visible: false,
        category: "",
        text: "",
        showWordReveal: false,
      };
    }
    const { question, questionPhase, revealWords } = currentGame;
    return {
      visible: true,
      category: question.category,
      text: question.text,
      showWordReveal: Boolean(questionPhase && revealWords.length > 0),
    };
  }, [currentGame]);
}
