import { useScoringView } from "../../hooks/useScoringView";

export function ScoringView() {
  const { visible, rows } = useScoringView();
  if (!visible) return null;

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
          {rows.map((row) => (
            <tr key={row.playerId}>
              <td className="scoring-name">{row.name}</td>
              <td className="scoring-answer">{row.answerGiven}</td>
              <td>
                <span
                  className={`badge badge-${row.evaluation ?? "unknown"}`}
                >
                  {row.evaluation ?? "—"}
                </span>
              </td>
              <td className="scoring-points">
                {row.pointsGiven > 0 ? "+" : ""}
                {row.pointsGiven}
              </td>
              <td className="scoring-total">{row.total}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
