import { useGame } from "../../GameContext";
import { getCurrentBuzzer, getRoundAnswers } from "../../shared";

export function BuzzerButton() {
  const { isPlayer, userId, game, sendEvent } = useGame();
  if (!isPlayer || !game || !userId) return null;

  const currentBuzzer = getCurrentBuzzer(game);
  if (currentBuzzer?.playerId === userId) return null;

  const roundAnswers = getRoundAnswers(game);
  const myBuzzAnswer = roundAnswers.find((a) => a.playerId === userId && a.buzzed);
  if (
    myBuzzAnswer &&
    (myBuzzAnswer.answerGiven != null ||
      myBuzzAnswer.evaluation !== undefined)
  )
    return null;

  const buzzerOrder = roundAnswers.filter((a) => a.buzzed);
  const myIndex = buzzerOrder.findIndex((a) => a.playerId === userId);
  const alreadyBuzzed = myIndex >= 0;
  const place = alreadyBuzzed ? myIndex + 1 : 0;

  const placeLabel =
    place === 1
      ? "1st"
      : place === 2
        ? "2nd"
        : place === 3
          ? "3rd"
          : place >= 4
            ? `${place}th`
            : "";

  return (
    <button
      type="button"
      className="buzzer-btn"
      disabled={alreadyBuzzed}
      onClick={() =>
        !alreadyBuzzed && sendEvent({ type: "playerBuzz", playerId: userId })
      }
      aria-disabled={alreadyBuzzed}
    >
      {alreadyBuzzed ? placeLabel : "BUZZ!"}
    </button>
  );
}
