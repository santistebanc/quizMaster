import { useGameView } from "../../hooks/useGameView";
import { STATE } from "../../shared";
import "./GameView.css";
import { Lobby } from "../lobby/Lobby";
import { RoundView } from "../round/RoundView";
import { Scoreboard } from "../scoreboard/Scoreboard";
import { AdminPanel } from "../admin/AdminPanel";
import { SettingsIcon } from "../icons/SettingsIcon";

export interface GameViewProps {
  onOpenSettings?: () => void;
}

export function GameView({ onOpenSettings }: GameViewProps = {}) {
  const { game, state, inRound, isAdmin, sendEvent } = useGameView();
  if (!game) return null;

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
        <div className="game-header-right">
          <AdminPanel />
          <button
            type="button"
            className="btn btn-secondary game-settings-btn"
            onClick={onOpenSettings}
            aria-label="Settings"
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      </header>

      {state === STATE.Lobby && <Lobby />}

      {inRound && <RoundView />}

      {state === STATE.GameOver && (
        <div className="round-screen">
          <h2 className="round-big-text">Game Over!</h2>
          {isAdmin && (
            <button
              className="btn btn-primary btn-lg"
              onClick={() => sendEvent({ type: "$reset" })}
            >
              Play Again
            </button>
          )}
        </div>
      )}

      <Scoreboard />
    </div>
  );
}
