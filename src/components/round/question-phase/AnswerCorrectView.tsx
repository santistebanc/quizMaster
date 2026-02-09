import { useCurrentGame } from "../../../hooks/useCurrentGame";
import { ResultDisplay } from "../ResultDisplay";

export function AnswerCorrectView() {
  const currentGame = useCurrentGame();
  if (!currentGame) return null;

  return <ResultDisplay type="correct" answer={currentGame.question?.answer} />;
}
