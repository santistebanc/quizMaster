import { useGame } from "../../GameContext";
import { useLobby } from "../../hooks/useLobby";
import "./Lobby.css";

export function Lobby() {
  const { joinInfo } = useGame();
  const { game, isAdmin, sendEvent, canStart, roundLabel } = useLobby();
  if (!game) return null;
  const hasStarted = game.currentRound !== null;
  /** Use joinInfo so the title updates immediately when switching rooms; game.roomId can lag. */
  const roomTitle = joinInfo?.roomId ?? game.roomId;

  return (
    <div className="lobby">
      <h2 className="lobby-title">{roomTitle}</h2>

      {roundLabel && (
        <p className="lobby-round-info">
          Round {roundLabel.current} / {roundLabel.total}
        </p>
      )}

      {isAdmin && (
        <div className="lobby-actions">
          {canStart && (
            <button
              className="btn btn-primary btn-lg"
              onClick={() => sendEvent({ type: "$start" })}
            >
              {hasStarted ? "Next Round" : "Start Game"}
            </button>
          )}
          {hasStarted && (
            <button
              className="btn btn-secondary"
              onClick={() => sendEvent({ type: "$reset" })}
            >
              Reset Game
            </button>
          )}
        </div>
      )}
    </div>
  );
}
