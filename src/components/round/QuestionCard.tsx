import { useGame } from "../../GameContext";
import { useCurrentGame } from "../../hooks/useCurrentGame";
import { WordReveal } from "./WordReveal";

export function QuestionCard() {
  const { revealContext } = useGame();
  const data = useCurrentGame();
  if (!data?.question) return null;

  const { question, questionPhase } = data;

  return (
    <div className="question-card">
      <span className="question-category">{question.category}</span>
      {questionPhase && revealContext ? (
        <WordReveal />
      ) : (
        <p className="question-text-full">{question.text}</p>
      )}
    </div>
  );
}
