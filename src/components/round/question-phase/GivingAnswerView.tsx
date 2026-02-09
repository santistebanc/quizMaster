import { useCurrentGame } from "../../../hooks/useCurrentGame";
import { BuzzerButton } from "../BuzzerButton";
import { AnswerInput } from "../AnswerInput";

export function GivingAnswerView() {
  const currentGame = useCurrentGame();
  if (!currentGame) return null;

  return (
    <>
      <AnswerInput />
      <BuzzerButton />
    </>
  );
}
