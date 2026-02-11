import { useAnswerEvaluationView } from "../../../hooks/useAnswerEvaluationView";

export function AnswerEvaluationView() {
  const { visible, answerGiven } = useAnswerEvaluationView();
  if (!visible || !answerGiven) return null;

  return (
    <div className="round-screen">
      <p className="round-big-text answer-evaluation-given">
        &ldquo;{answerGiven}&rdquo;
      </p>
    </div>
  );
}
