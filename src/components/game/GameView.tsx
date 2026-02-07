import { useGame } from "../../GameContext";
import { GAME_STATE } from "../../shared/states";
import "./GameView.css";
import { Lobby } from "../lobby/Lobby";
import { RoundView } from "../round/RoundView";
import { RoundBoard } from "../round-board/RoundBoard";
import { AdminPanel } from "../admin/AdminPanel";
import { Scoreboard } from "./Scoreboard";

export function GameView() {
  const { sendEvent, isPrivileged, game } = useGame();
  if (!game) return null;

  const { gameState } = game;

  return (
    <div className="game-view">
      <header className="game-header">
        <h1 className="game-title">SnapQuiz</h1>
        {game.currentRound != null && (
          <span className="game-round-badge">
            Round {game.currentRound + 1} / {game.rounds.length}
          </span>
        )}
      </header>

      {gameState === GAME_STATE.Lobby && <Lobby />}

      {gameState === GAME_STATE.PlayingRound && <RoundView />}

      {gameState === GAME_STATE.RoundComplete && (
        <div className="round-screen">
          <h2 className="round-big-text">Round Complete!</h2>
          <Scoreboard />
          {isPrivileged && (
            <div className="round-complete-actions">
              <button
                className="btn btn-primary btn-lg"
                onClick={() => sendEvent({ type: "nextRound" })}
              >
                Next Round
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => sendEvent({ type: "resetGame" })}
              >
                Reset Game
              </button>
            </div>
          )}
        </div>
      )}

      {gameState === GAME_STATE.GameOver && (
        <div className="round-screen">
          <h2 className="round-big-text">Game Over!</h2>
          <Scoreboard />
          {isPrivileged && (
            <button
              className="btn btn-primary btn-lg"
              onClick={() => sendEvent({ type: "resetGame" })}
            >
              Play Again
            </button>
          )}
        </div>
      )}

      {gameState === GAME_STATE.PlayingRound && <RoundBoard />}

      <AdminPanel />
    </div>
  );
}
