import { useCurrentGame } from "../../hooks/useCurrentGame";
import type { User } from "../../shared";
import { UserTypeIcon } from "../icons/UserTypeIcons";

export function Scoreboard() {
  const currentGame = useCurrentGame();
  if (!currentGame) return null;

  const { players, getPoints } = currentGame;
  const sorted = [...players].sort(
    (a, b) => getPoints(b.id) - getPoints(a.id)
  );

  return (
    <div className="scoreboard">
      <div className="scoreboard-list">
        {sorted.map((p: User, i: number) => (
          <div key={p.id} className="scoreboard-entry">
            <span className="scoreboard-rank">{i + 1}</span>
            <UserTypeIcon
              kind={p.isAdmin ? "admin" : "player"}
              className={`scoreboard-entry-icon ${p.isAdmin ? "scoreboard-entry-icon-admin" : ""}`}
              size={18}
            />
            <span className="scoreboard-name">{p.name}</span>
            <span className="scoreboard-points">
              {getPoints(p.id)} pts
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
