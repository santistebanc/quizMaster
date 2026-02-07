import { useCurrentGame } from "../../hooks/useCurrentGame";
import type { User } from "../../shared/types";

export function Scoreboard() {
  const data = useCurrentGame();
  if (!data) return null;

  const { players, game, getPoints } = data;
  const sorted = [...players].sort(
    (a, b) => getPoints(b.id) - getPoints(a.id)
  );

  return (
    <div className="scoreboard">
      <h3 className="scoreboard-title">Scoreboard</h3>
      <div className="scoreboard-list">
        {sorted.map((p: User, i: number) => (
          <div key={p.id} className="scoreboard-entry">
            <span className="scoreboard-rank">{i + 1}</span>
            <span className="scoreboard-name">{p.name}</span>
            {p.isAdmin && <span className="badge badge-admin">admin</span>}
            <span className="scoreboard-points">
              {getPoints(p.id)} pts
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
