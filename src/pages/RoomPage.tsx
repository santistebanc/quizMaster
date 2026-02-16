import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useGame } from "../GameContext";
import { JoinScreen } from "../components/join/JoinScreen";
import { GameView } from "../components/game/GameView";
import { RoomSettings } from "../components/settings/RoomSettings";
import { LoadingScreen } from "../components/LoadingScreen";
import { DynamicBackground } from "../components/DynamicBackground";

const ROOM_KEY = "quizmaster_roomId";

function normalizeRoomId(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12) || "";
}

export function RoomPage() {
  const { roomId: rawRoomId } = useParams<{ roomId: string }>();
  const navigate = useNavigate();
  const { join, connected, userId, joinInfo } = useGame();
  const autoJoinAttempted = useRef(false);
  const [showSettings, setShowSettings] = useState(false);

  const roomId = normalizeRoomId(rawRoomId ?? "");

  useEffect(() => {
    if (!roomId || connected || autoJoinAttempted.current) return;
    const storedRoomId = localStorage.getItem(ROOM_KEY);
    if (storedRoomId && storedRoomId === roomId) {
      autoJoinAttempted.current = true;
      // Server will use stored name/isAdmin/type for this deviceId; pass defaults for first-time
      join(roomId, "", "player", false);
    }
  }, [roomId, connected, join]);

  const ready = Boolean(connected && userId);

  // Only show loading when we're in the process of connecting (joinInfo set), not when we were kicked (joinInfo cleared)
  const hasStoredRoom = Boolean(typeof localStorage !== "undefined" && localStorage.getItem(ROOM_KEY) === roomId);
  const showConnecting = joinInfo != null && roomId && hasStoredRoom && !ready;

  if (!roomId) {
    navigate("/", { replace: true });
    return null;
  }

  if (showConnecting) {
    return <LoadingScreen ariaLabel="Connecting to room" />;
  }

  return (
    <>
      <DynamicBackground />
      <div style={{ position: "relative", zIndex: 1 }}>
        {ready && showSettings ? (
          <RoomSettings
            onBack={() => setShowSettings(false)}
            onExit={() => navigate("/", { replace: true })}
          />
        ) : ready ? (
          <GameView onOpenSettings={() => setShowSettings(true)} />
        ) : (
          <JoinScreen initialRoomId={roomId} onJoinSuccess={() => {}} />
        )}
      </div>
    </>
  );
}
