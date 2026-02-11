import { useMemo } from "react";
import { useCurrentGame } from "./useCurrentGame";

export interface UseGivingAnswerViewResult {
  visible: boolean;
}

export function useGivingAnswerView(): UseGivingAnswerViewResult {
  const currentGame = useCurrentGame();
  return useMemo(
    () => ({ visible: Boolean(currentGame) }),
    [currentGame]
  );
}
