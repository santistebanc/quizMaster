import { useGame } from "../GameContext";
import { isInRound } from "../shared";
import type { Game } from "../shared";
import type { ClientMessage } from "../shared";

export interface UseGameViewResult {
  game: Game | null;
  state: Game["state"];
  inRound: boolean;
  isAdmin: boolean;
  sendEvent: (event: ClientMessage["event"]) => void;
}

export function useGameView(): UseGameViewResult {
  const { sendEvent, isAdmin, game } = useGame();
  const state = game?.state ?? ("" as Game["state"]);
  const inRound = game ? isInRound(game) : false;

  return {
    game: game ?? null,
    state,
    inRound,
    isAdmin,
    sendEvent,
  };
}
