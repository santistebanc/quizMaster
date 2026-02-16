import { useMemo } from "react";
import { useGame } from "../GameContext";
import { getAdminEventsForState, isAdminPanelVisible } from "../shared";

export interface UseAdminPanelResult {
  visible: boolean;
  adminEvents: string[];
  sendEvent: ReturnType<typeof useGame>["sendEvent"];
}

export function useAdminPanel(): UseAdminPanelResult {
  const { isAdmin, sendEvent, game } = useGame();

  const adminEvents = useMemo(
    () => (game ? getAdminEventsForState(game.state) : []),
    [game]
  );

  const visible = isAdminPanelVisible(game, isAdmin);

  return {
    visible,
    adminEvents,
    sendEvent,
  };
}
