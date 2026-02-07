import { useGame } from "../../GameContext";
import {
  ROUND_STATE_EVENTS,
  GAME_STATE_EVENTS,
} from "../../shared/states";
import type { GameState, RoundState } from "../../shared/states";

export function AdminPanel() {
  const { isPrivileged, sendEvent, gameState, roundState } = useGame();
  if (!isPrivileged) return null;

  const roundButtons = roundState
    ? ROUND_STATE_EVENTS[roundState as RoundState] ?? []
    : [];
  const gameButtons = GAME_STATE_EVENTS[gameState as GameState] ?? [];

  const hasButtons = roundButtons.length > 0 || gameButtons.length > 0;
  if (!hasButtons) return null;

  return (
    <div className="admin-panel">
      <h3 className="admin-title">Admin Controls</h3>
      {roundState && (
        <span className="admin-state">Round: {roundState}</span>
      )}
      <div className="admin-buttons">
        {roundButtons.map((evt) => (
          <button
            key={evt}
            className="btn btn-admin"
            onClick={() => sendEvent({ type: evt } as never)}
          >
            {evt}
          </button>
        ))}
        {gameButtons.map((evt) => (
          <button
            key={evt}
            className="btn btn-admin"
            onClick={() => sendEvent({ type: evt } as never)}
          >
            {evt}
          </button>
        ))}
      </div>
    </div>
  );
}
