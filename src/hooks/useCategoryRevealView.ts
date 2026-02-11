import { useMemo } from "react";
import { useCurrentGame } from "./useCurrentGame";

export interface UseCategoryRevealViewResult {
  visible: boolean;
  category: string;
}

export function useCategoryRevealView(): UseCategoryRevealViewResult {
  const currentGame = useCurrentGame();

  return useMemo(() => {
    if (!currentGame) return { visible: false, category: "" };
    const category = currentGame.question?.category ?? "";
    return { visible: true, category };
  }, [currentGame]);
}
