import { useGame } from "../../GameContext";
import { STATE, isInRound } from "../../shared";
import "./GameView.css";
import { Lobby } from "../lobby/Lobby";
import { RoundView } from "../round/RoundView";
import { RoundBoard } from "../round-board/RoundBoard";
import { AdminPanel } from "../admin/AdminPanel";
import { Scoreboard } from "./Scoreboard";

export function GameView() {
  const { sendEvent, isPrivileged, game } = useGame();
  if (!game) return null;

  const { state } = game;
  const inRound = isInRound(game);

  return (
    <div className="game-view">
      <header className="game-header">
        <div className="game-header-left">
          {game.currentRound != null && (
            <span className="game-round-badge">
              Round {game.currentRound + 1} / {game.rounds.length}
            </span>
          )}
        </div>
        <AdminPanel />
      </header>

      {state === STATE.Lobby && <Lobby />}

      {inRound && <RoundView />}

      {state === STATE.GameOver && (
        <div className="round-screen">
          <h2 className="round-big-text">Game Over!</h2>
          <Scoreboard />
          {isPrivileged && (
            <button
              className="btn btn-primary btn-lg"
              onClick={() => sendEvent({ type: "$reset" })}
            >
              Play Again
            </button>
          )}
        </div>
      )}

      {inRound && <RoundBoard />}
    </div>
  );
}
