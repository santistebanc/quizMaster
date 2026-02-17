import { useMemo } from "react";
import { useCurrentGame } from "../../../hooks/useCurrentGame";
import { getAnswerResultViewState } from "../../../shared";
import { ResultDisplay } from "../ResultDisplay";

export function AnswerWrongView() {
  const currentGame = useCurrentGame();
  const { visible, answerGiven } = useMemo(
    () => getAnswerResultViewState(currentGame),
    [currentGame]
  );
  if (!visible) return null;

  return (
    <div className="round-screen">
      {answerGiven && (
        <p className="round-big-text answer-evaluation-given">
          &ldquo;{answerGiven}&rdquo;
        </p>
      )}
      <ResultDisplay type="wrong" />
    </div>
  );
}
