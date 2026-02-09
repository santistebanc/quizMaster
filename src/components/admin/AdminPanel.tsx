import { useGame } from "../../GameContext";
import { STATE_EVENTS } from "../../shared";
import "./AdminPanel.css";

export function AdminPanel() {
  const { isPrivileged, sendEvent, game } = useGame();
  if (!isPrivileged || !game) return null;

  const { state } = game;
  const allEvents = STATE_EVENTS[state] ?? [];
  const adminEvents = allEvents.filter((evt) => evt.startsWith("$"));

  if (adminEvents.length === 0) return null;

  return (
    <div className="admin-panel">
      <div className="admin-buttons">
        {adminEvents.map((evt) => (
          <button
            key={evt}
            className="btn btn-admin"
            onClick={() => sendEvent({ type: evt } as never)}
          >
            {evt.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
