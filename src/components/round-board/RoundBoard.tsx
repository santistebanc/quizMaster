import { useCurrentGame } from "../../hooks/useCurrentGame";
import { STATE } from "../../shared";
import { RoundBoardRow } from "./RoundBoardRow";
import "./RoundBoard.css";

export function RoundBoard() {
  const currentGame = useCurrentGame();
  if (!currentGame) return null;

  const {
    players,
    roundAnswers,
    currentBuzzer,
    question,
    state,
    scoringDone,
    getPoints,
  } = currentGame;

  if (players.length === 0) return null;

  const answerMap = new Map(roundAnswers.map((a) => [a.playerId, a]));
  const buzzerOrder = roundAnswers.filter((a) => a.buzzed);
  const buzzPlaceByPlayer = new Map<string, number>(
    buzzerOrder.map((a, i) => [a.playerId, i + 1])
  );
  const isGivingAnswer = state === STATE.GivingAnswer;
  const hideOptionSelections = state === STATE.OptionsReveal;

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
      <div className="answers-list">
        {sorted.map((player) => {
          const answer = answerMap.get(player.id);
          const showAsWaiting =
            hideOptionSelections && answer && !answer.buzzed;
          const buzzPlace = answer?.buzzed ? buzzPlaceByPlayer.get(player.id) : undefined;
          return (
            <RoundBoardRow
              key={player.id}
              player={player}
              answer={showAsWaiting ? undefined : answer}
              buzzPlace={buzzPlace}
              isCurrent={currentBuzzer?.playerId === player.id}
              isGivingAnswer={isGivingAnswer}
              scoringDone={scoringDone}
              question={question}
              totalPoints={getPoints(player.id)}
            />
          );
        })}
      </div>
    </div>
  );
}
