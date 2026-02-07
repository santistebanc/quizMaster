import { useCurrentGame } from "../../hooks/useCurrentGame";
import { RoundBoardRow } from "./RoundBoardRow";

export function RoundBoard() {
  const data = useCurrentGame();
  if (!data) return null;

  const {
    players,
    roundAnswers,
    currentBuzzer,
    question,
    questionSubState,
    scoringDone,
    getPoints,
  } = data;

  if (players.length === 0) return null;

  const answerMap = new Map(roundAnswers.map((a) => [a.playerId, a]));
  const isGivingAnswer = questionSubState === "GivingAnswer";

  const sorted = [...players].sort((a, b) => {
    const aAnswer = answerMap.get(a.id);
    const bAnswer = answerMap.get(b.id);
    const aIsCurrent = currentBuzzer?.playerId === a.id;
    const bIsCurrent = currentBuzzer?.playerId === b.id;

    if (aIsCurrent && !bIsCurrent) return -1;
    if (bIsCurrent && !aIsCurrent) return 1;
    if (aAnswer && !bAnswer) return -1;
    if (bAnswer && !aAnswer) return 1;
    return 0;
  });

  return (
    <div className="answers-panel">
      <h3 className="answers-title">Round Board</h3>
      <div className="answers-list">
        {sorted.map((player) => (
          <RoundBoardRow
            key={player.id}
            player={player}
            answer={answerMap.get(player.id)}
            isCurrent={currentBuzzer?.playerId === player.id}
            isGivingAnswer={isGivingAnswer}
            scoringDone={scoringDone}
            question={question}
            totalPoints={getPoints(player.id)}
          />
        ))}
      </div>
    </div>
  );
}
