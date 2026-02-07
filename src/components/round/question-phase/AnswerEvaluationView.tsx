import { useCurrentGame } from "../../../hooks/useCurrentGame";

export function AnswerEvaluationView() {
  const data = useCurrentGame();
  if (!data) return null;

  return (
    <div className="big-answer">
      <p className="big-answer-label">Answer given:</p>
      <h2 className="big-answer-text">
        {data.currentBuzzer?.answerGiven ?? "—"}
      </h2>
    </div>
  );
}
