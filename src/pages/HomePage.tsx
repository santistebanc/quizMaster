import { useNavigate } from "react-router-dom";
import { JoinScreen } from "../components/join/JoinScreen";
import { DynamicBackground } from "../components/DynamicBackground";

export function HomePage() {
  const navigate = useNavigate();
  return (
    <>
      <DynamicBackground />
      <div style={{ position: "relative", zIndex: 1 }}>
        <JoinScreen
          initialRoomId={undefined}
          onJoinSuccess={(roomId) => navigate(`/${roomId}`, { replace: true })}
        />
      </div>
    </>
  );
}
