import { useMemo, useCallback } from "react";
import { useGame } from "../GameContext";
import { getBuzzerButtonState } from "../shared";

export interface UseBuzzerButtonResult {
  visible: boolean;
  alreadyBuzzed: boolean;
  placeLabel: string;
  onBuzz: () => void;
}

export function useBuzzerButton(): UseBuzzerButtonResult {
  const { isPlayer, userId, game, sendEvent } = useGame();

  const { visible, alreadyBuzzed, placeLabel } = useMemo(() => {
    if (!isPlayer || !game) return { visible: false, alreadyBuzzed: false, placeLabel: "" };
    return getBuzzerButtonState(game, userId);
  }, [isPlayer, userId, game]);

  const onBuzz = useCallback(() => {
    if (!alreadyBuzzed && userId) {
      sendEvent({ type: "playerBuzz", playerId: userId });
    }
  }, [alreadyBuzzed, userId, sendEvent]);

  return {
    visible,
    alreadyBuzzed,
    placeLabel,
    onBuzz,
  };
}
