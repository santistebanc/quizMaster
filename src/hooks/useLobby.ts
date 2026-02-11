import { useMemo } from "react";
import { useGame } from "../GameContext";
import type { User } from "../shared";

export interface UseLobbyResult {
  game: ReturnType<typeof useGame>["game"];
  players: User[];
  screens: User[];
  isAdmin: boolean;
  sendEvent: ReturnType<typeof useGame>["sendEvent"];
  canStart: boolean;
}

export function useLobby(): UseLobbyResult {
  const { game, sendEvent, isAdmin } = useGame();

  const { players, screens } = useMemo(() => {
    if (!game) return { players: [], screens: [] };
    const players = game.users.filter((u: User) => u.type === "player");
    const screens = game.users.filter((u: User) => u.type === "screen");
    return { players, screens };
  }, [game]);

  return {
    game: game ?? null,
    players,
    screens,
    isAdmin,
    sendEvent,
    canStart: players.length > 0,
  };
}
