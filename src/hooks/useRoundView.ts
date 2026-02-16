import { useMemo } from "react";
import { useGame } from "../GameContext";
import { getRoundViewState } from "../shared";
import type { RoundViewState } from "../shared";

export type { RoundViewState, PersistentOptionsView } from "../shared/types";

export type UseRoundViewResult = RoundViewState;

export function useRoundView(): UseRoundViewResult {
  const { game } = useGame();
  return useMemo(() => getRoundViewState(game), [game]);
}
