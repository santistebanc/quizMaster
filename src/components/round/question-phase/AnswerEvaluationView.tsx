import { useMemo } from "react";
import { useCurrentGame } from "../../../hooks/useCurrentGame";

export function AnswerEvaluationView() {
  const currentGame = useCurrentGame();
  const answerGiven = useMemo(
    () => currentGame?.currentBuzzer?.answerGiven?.trim() ?? null,
    [currentGame]
  );
  if (!answerGiven) return null;

  return (
    <div className="round-screen">
      <p className="round-big-text answer-evaluation-given">
        &ldquo;{answerGiven}&rdquo;
      </p>
    </div>
  );
}
