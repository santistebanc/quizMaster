import { useCurrentGame } from "../../hooks/useCurrentGame";
import type { Answer } from "../../shared";

export function ScoringView() {
  const currentGame = useCurrentGame();
  if (!currentGame) return null;

  const { players, roundAnswers, getPoints } = currentGame;

  return (
    <div className="round-screen scoring-screen">
      <h2 className="scoring-title">Round Results</h2>
      <table className="scoring-table">
        <thead>
          <tr>
            <th>Player</th>
            <th>Answer</th>
            <th>Result</th>
            <th>Points</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {roundAnswers.map((a: Answer) => {
            const name =
              players.find((p) => p.id === a.playerId)?.name ?? a.playerId;
            const total = getPoints(a.playerId);
            return (
              <tr key={a.playerId}>
                <td className="scoring-name">{name}</td>
                <td className="scoring-answer">{a.answerGiven ?? "—"}</td>
                <td>
                  <span
                    className={`badge badge-${a.evaluation ?? "unknown"}`}
                  >
                    {a.evaluation ?? "—"}
                  </span>
                </td>
                <td className="scoring-points">
                  {a.pointsGiven > 0 ? "+" : ""}
                  {a.pointsGiven}
                </td>
                <td className="scoring-total">{total}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
