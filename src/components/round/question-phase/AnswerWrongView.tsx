import { useAnswerResultView } from "../../../hooks/useAnswerResultView";
import { ResultDisplay } from "../ResultDisplay";

export function AnswerWrongView() {
  const { visible, answerGiven } = useAnswerResultView();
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
