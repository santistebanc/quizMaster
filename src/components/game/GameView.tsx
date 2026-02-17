import { useGame } from "../../GameContext";
import type { Game } from "../../shared";
import { getRoundLabel, STATE, getWinners, isInRound, getCurrentUser } from "../../shared";
import { useConfettiOnGameOver } from "../../hooks/useConfettiOnGameOver";
import "./GameView.css";
import { Lobby } from "../lobby/Lobby";
import { RoundView } from "../round/RoundView";
import { Scoreboard } from "../scoreboard/Scoreboard";
import { AdminPanel } from "../admin/AdminPanel";
import { SettingsIcon } from "../icons/SettingsIcon";
import { UserTypeIcon } from "../icons/UserTypeIcons";

export interface GameViewProps {
  onOpenSettings?: () => void;
}

export function GameView({ onOpenSettings }: GameViewProps = {}) {
  const { game, userId, isAdmin, sendEvent } = useGame();
  useConfettiOnGameOver(game ?? null);

  const state: Game["state"] = game?.state ?? "Lobby";
  const inRound = game ? isInRound(game) : false;
  const isGameOver = state === STATE.GameOver;
  const winners = game && isGameOver ? getWinners(game) : [];

  if (!game) return null;

  const currentUser = getCurrentUser(game, userId);
  const isScreen = currentUser?.type === "screen";
  const roundLabel = getRoundLabel(game);

  return (
    <div className="game-view">
      <header className="game-header">
        <div className="game-header-left">
          {isScreen && currentUser ? (
            <div className="game-screen-badge">
              <UserTypeIcon
                kind="screen"
                size={20}
              />
              <span>{currentUser.name}</span>
            </div>
          ) : (
            roundLabel && (
              <span className="game-round-badge">
                Round {roundLabel.current} / {roundLabel.total}
              </span>
            )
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
          {winners.length === 1 ? (
            <>
              <h2 className="round-big-text winner-name">{winners[0].name}</h2>
              <p className="winner-subtitle">Wins!</p>
            </>
          ) : winners.length > 1 ? (
            <>
              <h2 className="round-big-text winner-name">
                {winners.map(w => w.name).join(" & ")}
              </h2>
              <p className="winner-subtitle">Tie!</p>
            </>
          ) : (
            <h2 className="round-big-text">Game Over!</h2>
          )}
          {isAdmin && (
            <button
              className="btn btn-primary btn-lg"
              onClick={() => sendEvent({ type: "$exit" })}
            >
              Exit
            </button>
          )}
        </div>
      )}

      <Scoreboard />
    </div>
  );
}
