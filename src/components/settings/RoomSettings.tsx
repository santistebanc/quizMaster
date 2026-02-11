import { useGame } from "../../GameContext";
import { BackIcon } from "../icons/BackIcon";
import { ExitIcon } from "../icons/ExitIcon";
import { Scoreboard } from "../scoreboard/Scoreboard";
import "./RoomSettings.css";

export interface RoomSettingsProps {
  onBack: () => void;
  onExit: () => void;
}

export function RoomSettings({ onBack, onExit }: RoomSettingsProps) {
  const { disconnect } = useGame();

  const handleExit = () => {
    disconnect();
    onExit();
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
      <Scoreboard />
    </div>
  );
}
