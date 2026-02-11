import { useLobby } from "../../hooks/useLobby";
import { UserTypeIcon } from "../icons/UserTypeIcons";
import "./Lobby.css";

export function Lobby() {
  const { game, screens, isAdmin, sendEvent, canStart } =
    useLobby();
  if (!game) return null;

  return (
    <div className="lobby">
      <h2 className="lobby-title">{game.roomId}</h2>

      <div className="lobby-users">
        {screens.length > 0 && (
          <ul className="lobby-list lobby-screens">
            {screens.map((u) => (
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
        )}
      </div>

      {isAdmin && canStart && (
        <button
          className="btn btn-primary btn-lg"
          onClick={() => sendEvent({ type: "$start" })}
        >
          Start Game
        </button>
      )}
    </div>
  );
}
