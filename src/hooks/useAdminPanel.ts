import { useMemo } from "react";
import { useGame } from "../GameContext";
import { STATE_EVENTS } from "../shared";

export interface UseAdminPanelResult {
  visible: boolean;
  adminEvents: string[];
  sendEvent: ReturnType<typeof useGame>["sendEvent"];
}

export function useAdminPanel(): UseAdminPanelResult {
  const { isAdmin, sendEvent, game } = useGame();

  const adminEvents = useMemo(() => {
    if (!isAdmin || !game) return [];
    const state = game.state;
    const allEvents = STATE_EVENTS[state] ?? [];
    return allEvents.filter((evt) => evt.startsWith("$"));
  }, [isAdmin, game]);

  return {
    visible: Boolean(isAdmin && game && adminEvents.length > 0),
    adminEvents,
    sendEvent,
  };
}
