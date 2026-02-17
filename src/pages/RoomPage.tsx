import { useNavigate, useParams } from "react-router-dom";
import { JoinScreen } from "../components/join/JoinScreen";
import { RoomScreen } from "../components/room/RoomScreen";
import { PageLayout } from "../components/PageLayout";
import { useAutoJoin } from "../hooks/useRoomPageState";
import { useGame } from "../GameContext";
import { normalizeRoomId } from "../utils/roomId";
import { ConnectedProvider } from "../AppProvider";

export function RoomPage() {
  const { roomId: rawRoomId } = useParams<{ roomId: string }>();
  const { joinInfo } = useGame();
  const navigate = useNavigate();
  const roomId = normalizeRoomId(rawRoomId ?? "");

  useAutoJoin(roomId);

  if (!roomId) {
    navigate("/", { replace: true });
    return null;
  }

  if (joinInfo?.roomId !== roomId) {
    return (
      <PageLayout>
        <JoinScreen />
      </PageLayout>
    );
  }

  return (
    <ConnectedProvider key={`${joinInfo.roomId}-${joinInfo.name}`} joinInfo={joinInfo}>
      <PageLayout>
        <RoomScreen />
      </PageLayout>
    </ConnectedProvider>
  );
}
