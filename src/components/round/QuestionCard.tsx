import { useCurrentGame } from "../../hooks/useCurrentGame";
import { WordReveal } from "./WordReveal";

export function QuestionCard() {
  const currentGame = useCurrentGame();
  if (!currentGame?.question) return null;

  const { question, questionPhase, revealWords } = currentGame;

  return (
    <div className="question-card">
      <span className="question-category">{question.category}</span>
      {questionPhase && revealWords.length > 0 ? (
        <WordReveal />
      ) : (
        <p className="question-text-full">{question.text}</p>
      )}
    </div>
  );
}
