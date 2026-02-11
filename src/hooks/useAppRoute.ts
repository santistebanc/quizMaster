import { useGame } from "../GameContext";

export interface UseAppRouteResult {
  showJoinScreen: boolean;
  showGameView: boolean;
}

export function useAppRoute(): UseAppRouteResult {
  const { connected, userId } = useGame();
  const ready = Boolean(connected && userId);
  return {
    showJoinScreen: !ready,
    showGameView: ready,
  };
}
