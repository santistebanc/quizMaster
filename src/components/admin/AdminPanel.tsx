import { useAdminPanel } from "../../hooks/useAdminPanel";
import "./AdminPanel.css";

export function AdminPanel() {
  const { visible, adminEvents, sendEvent } = useAdminPanel();
  if (!visible) return null;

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
