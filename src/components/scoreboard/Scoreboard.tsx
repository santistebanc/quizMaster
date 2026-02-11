import { useGame } from "../../GameContext";
import { useScoreboard } from "../../hooks/useScoreboard";
import { ScoreboardRow } from "./ScoreboardRow";
import "./Scoreboard.css";

export function Scoreboard() {
  const { rows } = useScoreboard();
  const { isAdmin, sendEvent } = useGame();
  if (rows === null) return null;

  return (
    <div className="answers-panel">
      {rows.length === 0 ? (
        <p className="scoreboard-empty">No players in the room.</p>
      ) : (
        <div className="answers-list">
          {rows.map((row) => (
            <ScoreboardRow
              key={row.player.id}
              player={row.player}
              answer={row.answer}
              buzzPlace={row.buzzPlace}
              isCurrent={row.isCurrent}
              isGivingAnswer={row.isGivingAnswer}
              scoringDone={row.scoringDone}
              question={row.question}
              totalPoints={row.totalPoints}
              isAdmin={isAdmin}
              sendEvent={sendEvent}
            />
          ))}
        </div>
      )}
    </div>
  );
}
