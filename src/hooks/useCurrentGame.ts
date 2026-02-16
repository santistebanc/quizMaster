import { useMemo } from "react";
import { useGame } from "../GameContext";
import type { State, User, Question } from "../shared";
import { getCurrentGameData, getPlayers, getCurrentQuestion, getPlayerPoints } from "../shared";

// Re-export type for consumers
export type { CurrentGameData } from "../shared/types";

/**
 * Returns all commonly needed game data in one call,
 * or null if the game isn't loaded yet.
 */
export function useCurrentGame(): import("../shared/types").CurrentGameData | null {
  const { game } = useGame();
  return useMemo(() => (game ? getCurrentGameData(game) : null), [game]);
}

// ── Focused Selectors (for components that only need one value) ───

/** Get just the state. */
export function useState(): State | null {
  const { game } = useGame();
  return game?.state ?? null;
}

/** Get just the players list. */
export function usePlayers(): User[] {
  const { game } = useGame();
  return game ? getPlayers(game) : [];
}

/** Get just the current question. */
export function useQuestion(): Question | null {
  const { game } = useGame();
  return game ? getCurrentQuestion(game) : null;
}

/** Get a function to look up player points. */
export function usePlayerPoints(): (playerId: string) => number {
  const { game } = useGame();
  return (playerId: string) => (game ? getPlayerPoints(game, playerId) : 0);
}
