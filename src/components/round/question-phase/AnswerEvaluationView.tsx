import { useCurrentGame } from "../../../hooks/useCurrentGame";

export function AnswerEvaluationView() {
  const currentGame = useCurrentGame();
  if (!currentGame) return null;

  const { currentBuzzer } = currentGame;
  const answerGiven = currentBuzzer?.answerGiven?.trim();

  if (!answerGiven) return null;

  return (
    <div className="round-screen">
      <p className="round-big-text answer-evaluation-given">
        &ldquo;{answerGiven}&rdquo;
      </p>
    </div>
  );
}
