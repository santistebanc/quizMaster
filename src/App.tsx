import { useGame } from "./GameContext";
import { JoinScreen } from "./components/join/JoinScreen";
import { GameView } from "./components/game/GameView";
import "./App.css";

function App() {
  const { connected, userId } = useGame();

  if (!connected || !userId) {
    return <JoinScreen />;
  }

  return <GameView />;
}

export default App;
