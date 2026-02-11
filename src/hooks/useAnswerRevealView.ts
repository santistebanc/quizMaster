import { useMemo } from "react";
import { useCurrentGame } from "./useCurrentGame";

export interface UseAnswerRevealViewResult {
  visible: boolean;
  answer: string;
}

export function useAnswerRevealView(): UseAnswerRevealViewResult {
  const currentGame = useCurrentGame();

  return useMemo(() => {
    if (!currentGame) return { visible: false, answer: "" };
    const answer = currentGame.question?.answer ?? "";
    return { visible: true, answer };
  }, [currentGame]);
}
