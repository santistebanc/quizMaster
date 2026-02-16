import { useLobby } from "../../hooks/useLobby";
import { getRoundLabel } from "../../shared";
import "./Lobby.css";

export function Lobby() {
  const { game, isAdmin, sendEvent, canStart } = useLobby();
  if (!game) return null;

  const roundLabel = getRoundLabel(game);
  const hasStarted = game.currentRound !== null;

  return (
    <div className="lobby">
      <h2 className="lobby-title">{game.roomId}</h2>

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
