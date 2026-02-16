import { useMemo } from "react";
import { useGame } from "../GameContext";
import { getCurrentGameData } from "../shared";

export type { CurrentGameData } from "../shared/types";

/**
 * Returns all commonly needed game data in one call,
 * or null if the game isn't loaded yet.
 */
export function useCurrentGame(): import("../shared/types").CurrentGameData | null {
  const { game } = useGame();
  return useMemo(() => (game ? getCurrentGameData(game) : null), [game]);
}
