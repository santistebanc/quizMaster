import { useCurrentGame } from "../../../hooks/useCurrentGame";

export function AnswerEvaluationView() {
  const currentGame = useCurrentGame();
  if (!currentGame) return null;

  // Answer is already shown in the round board; no duplicate here.
  return null;
}
