import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useGame } from "../GameContext";
import { JoinScreen } from "../components/join/JoinScreen";
import { GameView } from "../components/game/GameView";
import { RoomSettings } from "../components/settings/RoomSettings";
import { LoadingScreen } from "../components/LoadingScreen";
import { DynamicBackground } from "../components/DynamicBackground";

const NAME_KEY = "quizmaster_name";
const USER_TYPE_KEY = "quizmaster_userType";
const ADMIN_KEY = "quizmaster_isAdmin";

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
    const name = localStorage.getItem(NAME_KEY)?.trim();
    const userType = localStorage.getItem(USER_TYPE_KEY);
    const isAdmin = localStorage.getItem(ADMIN_KEY) === "1";
    if (name && userType) {
      autoJoinAttempted.current = true;
      join(roomId, name, userType, isAdmin);
    }
  }, [roomId, connected, join]);

  const ready = Boolean(connected && userId);

  const hasStoredCredentials = Boolean(
    typeof localStorage !== "undefined" &&
      localStorage.getItem(NAME_KEY)?.trim() &&
      localStorage.getItem(USER_TYPE_KEY)
  );

  // Only show loading when we're in the process of connecting (joinInfo set), not when we were kicked (joinInfo cleared)
  const showConnecting = joinInfo != null && roomId && hasStoredCredentials && !ready;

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
