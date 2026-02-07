import { useCurrentGame } from "../../../hooks/useCurrentGame";
import { BuzzerButton } from "../BuzzerButton";
import { AnswerInput } from "../AnswerInput";

export function GivingAnswerView() {
  const data = useCurrentGame();
  if (!data) return null;

  const { currentBuzzer, players } = data;
  const buzzerName =
    players.find((p) => p.id === currentBuzzer?.playerId)?.name ?? "?";

  return (
    <>
      <AnswerInput />
      <BuzzerButton />
      {currentBuzzer && (
        <p className="giving-answer-label">{buzzerName} is answering...</p>
      )}
    </>
  );
}
