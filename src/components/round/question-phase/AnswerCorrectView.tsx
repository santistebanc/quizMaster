import { useAnswerResultView } from "../../../hooks/useAnswerResultView";
import { ResultDisplay } from "../ResultDisplay";

export function AnswerCorrectView() {
  const { visible, answerGiven, correctAnswer } =
    useAnswerResultView();
  if (!visible) return null;

  return (
    <div className="round-screen">
      {answerGiven && (
        <p className="round-big-text answer-evaluation-given">
          &ldquo;{answerGiven}&rdquo;
        </p>
      )}
      <ResultDisplay type="correct" answer={correctAnswer} />
    </div>
  );
}
