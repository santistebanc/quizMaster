import { useGame } from "../../GameContext";
import type { User } from "../../shared/types";
import "./Lobby.css";

export function Lobby() {
  const { game, sendEvent, isPrivileged } = useGame();
  if (!game) return null;

  const players = game.users.filter((u: User) => u.type === "player");
  const screens = game.users.filter((u: User) => u.type === "screen");

  return (
    <div className="lobby">
      <h2 className="lobby-title">Lobby</h2>
      <p className="lobby-room">Room: {game.roomId}</p>

      <div className="lobby-users">
        <h3 className="lobby-section-title">Players ({players.length})</h3>
        {players.length === 0 && (
          <p className="lobby-empty">Waiting for players...</p>
        )}
        <ul className="lobby-list">
          {players.map((u: User) => (
            <li key={u.id} className="lobby-user">
              <span className="lobby-user-name">{u.name}</span>
              {u.isAdmin && <span className="badge badge-admin">admin</span>}
            </li>
          ))}
        </ul>

        {screens.length > 0 && (
          <>
            <h3 className="lobby-section-title">
              Screens ({screens.length})
            </h3>
            <ul className="lobby-list">
              {screens.map((u: User) => (
                <li key={u.id} className="lobby-user">
                  <span className="lobby-user-name">{u.name}</span>
                  <span className="badge badge-screen">screen</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {isPrivileged && (
        <button
          className="btn btn-primary btn-lg"
          onClick={() => sendEvent({ type: "startGame" })}
          disabled={players.length === 0}
        >
          Start Game
        </button>
      )}
    </div>
  );
}
