import { useMemo } from "react";
import { useGame } from "../GameContext";
import { getLobbyState, getRoundLabel } from "../shared";

export interface UseLobbyResult {
  game: ReturnType<typeof useGame>["game"];
  players: ReturnType<typeof getLobbyState>["players"];
  screens: ReturnType<typeof getLobbyState>["screens"];
  roundLabel: ReturnType<typeof getRoundLabel>;
  isAdmin: boolean;
  sendEvent: ReturnType<typeof useGame>["sendEvent"];
  canStart: boolean;
}

export function useLobby(): UseLobbyResult {
  const { game, sendEvent, isAdmin } = useGame();

  const lobbyState = useMemo(() => {
    if (!game) return { players: [], screens: [], canStart: false, roundLabel: null as ReturnType<typeof getRoundLabel> };
    return { ...getLobbyState(game), roundLabel: getRoundLabel(game) };
  }, [game]);

  return {
    game: game ?? null,
    players: lobbyState.players,
    screens: lobbyState.screens,
    roundLabel: lobbyState.roundLabel,
    isAdmin,
    sendEvent,
    canStart: lobbyState.canStart,
  };
}
