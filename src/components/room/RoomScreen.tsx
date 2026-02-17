import { useNavigate } from "react-router-dom";
import { GameView } from "../game/GameView";
import { RoomSettings } from "../settings/RoomSettings";
import { LoadingScreen } from "../LoadingScreen";
import { useRoomPageState } from "../../hooks/useRoomPageState";
import { useGame } from "../../GameContext";

export function RoomScreen() {
  const { showConnecting } = useRoomPageState();
  const { reconnecting, showSettings = false, setShowSettings } = useGame();
  const navigate = useNavigate();

  if (showConnecting) {
    return (
      <LoadingScreen
        ariaLabel={reconnecting ? "Reconnecting…" : "Connecting to room"}
      />
    );
  }

  return showSettings ? (
    <RoomSettings
      onBack={() => setShowSettings?.(false)}
      onExit={() => navigate("/", { replace: true })}
    />
  ) : (
    <GameView onOpenSettings={() => setShowSettings?.(true)} />
  );
}
