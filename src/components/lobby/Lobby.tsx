import { useGame } from "../../GameContext";
import type { User } from "../../shared";
import { UserTypeIcon } from "../icons/UserTypeIcons";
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
        {players.length === 0 && (
          <p className="lobby-empty">Waiting for players...</p>
        )}
        <ul className="lobby-list">
          {players.map((u: User) => (
            <li key={u.id} className="lobby-user">
              <UserTypeIcon
                kind={u.isAdmin ? "admin" : "player"}
                className={`lobby-user-icon ${u.isAdmin ? "lobby-user-icon-admin" : ""}`}
                size={18}
              />
              <span className="lobby-user-name">{u.name}</span>
            </li>
          ))}
        </ul>

        {screens.length > 0 && (
          <>
            <ul className="lobby-list">
              {screens.map((u: User) => (
                <li key={u.id} className="lobby-user">
                  <UserTypeIcon
                    kind="screen"
                    className="lobby-user-icon lobby-user-icon-screen"
                    size={18}
                  />
                  <span className="lobby-user-name">{u.name}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {isPrivileged && (
        <button
          className="btn btn-primary btn-lg"
          onClick={() => sendEvent({ type: "$start" })}
          disabled={players.length === 0}
        >
          Start Game
        </button>
      )}
    </div>
  );
}
