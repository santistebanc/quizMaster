import { useGame } from "./GameContext";
import { JoinScreen } from "./components/join/JoinScreen";
import { GameView } from "./components/game/GameView";
import { DynamicBackground } from "./components/DynamicBackground";
import "./App.css";

function App() {
  const { connected, userId } = useGame();

  return (
    <>
      <DynamicBackground />
      <div style={{ position: "relative", zIndex: 1 }}>
        {!connected || !userId ? <JoinScreen /> : <GameView />}
      </div>
    </>
  );
}

export default App;
