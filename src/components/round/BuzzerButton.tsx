import { useGame } from "../../GameContext";
import { getRoundAnswers } from "../../shared/gameLogic";

export function BuzzerButton() {
  const { isPlayer, userId, game, sendEvent } = useGame();
  if (!isPlayer || !game || !userId) return null;

  const alreadyBuzzed = getRoundAnswers(game).some(
    (a) => a.playerId === userId
  );
  if (alreadyBuzzed) return null;

  return (
    <button
      className="buzzer-btn"
      onClick={() => sendEvent({ type: "playerBuzz", playerId: userId })}
    >
      BUZZ!
    </button>
  );
}
