import { useGame } from "../../GameContext";
import { getCurrentUser } from "../../shared";
import { BackIcon } from "../icons/BackIcon";
import { ExitIcon } from "../icons/ExitIcon";
import { Scoreboard } from "../scoreboard/Scoreboard";
import { PlayerIcon, AdminIcon } from "../icons/UserTypeIcons";
import "./RoomSettings.css";

export interface RoomSettingsProps {
  onBack: () => void;
  onExit: () => void;
}

export function RoomSettings({ onBack, onExit }: RoomSettingsProps) {
  const { disconnect, game, userId, sendEvent } = useGame();
  const currentUser = getCurrentUser(game, userId);
  const isScreen = currentUser?.type === "screen";
  const isAdmin = currentUser?.isAdmin ?? false;

  const handleExit = () => {
    disconnect();
    onExit();
  };

  const toggleAdmin = () => {
    if (currentUser) {
      sendEvent({ type: "userSetAdmin", userId: currentUser.id });
    }
  };

  return (
    <div className="room-settings">
      <header className="room-settings-header">
        <button
          type="button"
          className="btn btn-secondary room-settings-back"
          onClick={onBack}
          aria-label="Back"
        >
          <BackIcon size={20} />
        </button>
        <h2 className="room-settings-title">Settings</h2>
        <button
          type="button"
          className="btn btn-secondary room-settings-exit-btn"
          onClick={handleExit}
          aria-label="Exit room"
        >
          <ExitIcon size={20} />
          Exit room
        </button>
      </header>
      
      {isScreen && (
        <div className="room-settings-section">
          <button
            type="button"
            className={`admin-toggle-btn ${isAdmin ? "admin-toggle-btn-on" : ""}`}
            onClick={toggleAdmin}
          >
            {isAdmin ? (
              <>
                <AdminIcon size={20} />
                <span>Admin Mode</span>
              </>
            ) : (
              <>
                <PlayerIcon size={20} />
                <span>Regular Mode</span>
              </>
            )}
          </button>
        </div>
      )}
      
      <Scoreboard />
    </div>
  );
}
