import { useMemo } from "react";
import { getAnswerPoints } from "../../shared";
import { useCurrentGame } from "../../hooks/useCurrentGame";

export interface ScoringRow {
  playerId: string;
  name: string;
  answerGiven: string;
  evaluation: string | undefined;
  pointsGiven: number;
  total: number;
}

export function ScoringView() {
  const currentGame = useCurrentGame();
  const rows: ScoringRow[] = useMemo(() => {
    if (!currentGame) return [];
    const { players, roundAnswers, getPoints, game } = currentGame;
    const getPlayerName = (playerId: string) =>
      players.find((p) => p.id === playerId)?.name ?? playerId;
    return roundAnswers.map((a) => ({
      playerId: a.playerId,
      name: getPlayerName(a.playerId),
      answerGiven: a.answerGiven ?? "—",
      evaluation: a.evaluation,
      pointsGiven: getAnswerPoints(a, game.config),
      total: getPoints(a.playerId),
    }));
  }, [currentGame]);
  if (!currentGame) return null;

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
