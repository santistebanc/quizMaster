import { useCurrentGame } from "../../../hooks/useCurrentGame";
import { ResultDisplay } from "../ResultDisplay";

function getLastEvaluatedAnswerGiven(roundAnswers: { buzzed?: boolean; evaluation?: string; answerGiven?: string }[]): string | undefined {
  const evaluated = roundAnswers.filter((a) => a.buzzed && a.evaluation !== undefined);
  const last = evaluated[evaluated.length - 1];
  return last?.answerGiven?.trim();
}

export function AnswerCorrectView() {
  const currentGame = useCurrentGame();
  if (!currentGame) return null;

  const answerGiven = getLastEvaluatedAnswerGiven(currentGame.roundAnswers);

  return (
    <div className="round-screen">
      {answerGiven && (
        <p className="round-big-text answer-evaluation-given">
          &ldquo;{answerGiven}&rdquo;
        </p>
      )}
      <ResultDisplay type="correct" answer={currentGame.question?.answer} />
    </div>
  );
}
