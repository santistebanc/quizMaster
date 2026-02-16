import { useMemo } from "react";
import { useGame } from "../GameContext";
import { getLobbyState } from "../shared";

export interface UseLobbyResult {
  game: ReturnType<typeof useGame>["game"];
  players: ReturnType<typeof getLobbyState>["players"];
  screens: ReturnType<typeof getLobbyState>["screens"];
  isAdmin: boolean;
  sendEvent: ReturnType<typeof useGame>["sendEvent"];
  canStart: boolean;
}

export function useLobby(): UseLobbyResult {
  const { game, sendEvent, isAdmin } = useGame();

  const lobbyState = useMemo(() => (game ? getLobbyState(game) : { players: [], screens: [], canStart: false }), [game]);

  return {
    game: game ?? null,
    players: lobbyState.players,
    screens: lobbyState.screens,
    isAdmin,
    sendEvent,
    canStart: lobbyState.canStart,
  };
}
