import { useMemo } from "react";
import { useCurrentGame } from "./useCurrentGame";

export interface UseWordRevealResult {
  visible: boolean;
  visibleWords: string[];
  stoppedEarly: boolean;
}

export function useWordReveal(): UseWordRevealResult {
  const currentGame = useCurrentGame();

  return useMemo(() => {
    if (!currentGame?.question) {
      return { visible: false, visibleWords: [], stoppedEarly: false };
    }

    const { revealWords, revealIndex, questionPhase, question } = currentGame;
    const words =
      revealWords.length > 0 ? revealWords : question.text.split(/\s+/);
    const allRevealed = !questionPhase;
    const lastVisibleIndex = allRevealed ? words.length - 1 : revealIndex;
    const visibleWords = words.slice(0, lastVisibleIndex + 1);
    const stoppedEarly = questionPhase && visibleWords.length < words.length;

    return {
      visible: true,
      visibleWords,
      stoppedEarly,
    };
  }, [currentGame]);
}
