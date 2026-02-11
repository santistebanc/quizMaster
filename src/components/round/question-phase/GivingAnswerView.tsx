import { useGivingAnswerView } from "../../../hooks/useGivingAnswerView";
import { BuzzerButton } from "../BuzzerButton";
import { AnswerInput } from "../AnswerInput";

export function GivingAnswerView() {
  const { visible } = useGivingAnswerView();
  if (!visible) return null;

  return (
    <>
      <AnswerInput />
      <BuzzerButton />
    </>
  );
}
