import { useMemo } from "react";
import { useGame } from "../GameContext";
import { getScoreboardRows } from "../shared";
import type { ScoreboardRowData } from "../shared";

export type { ScoreboardRowData };

export interface UseScoreboardResult {
  rows: ScoreboardRowData[] | null;
}

export function useScoreboard(): UseScoreboardResult {
  const { game } = useGame();
  const rows = useMemo(() => (game ? getScoreboardRows(game) : null), [game]);
  return { rows };
}
