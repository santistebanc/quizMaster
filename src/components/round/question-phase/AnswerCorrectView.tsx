import { useCurrentGame } from "../../../hooks/useCurrentGame";

export function AnswerCorrectView() {
  const data = useCurrentGame();
  if (!data) return null;

  return (
    <div className="result-display">
      <div className="result-icon result-correct">&#10003;</div>
      <p className="result-label">Correct!</p>
      <p className="result-answer">{data.question?.answer}</p>
    </div>
  );
}
