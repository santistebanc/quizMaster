import { useQuestionCard } from "../../hooks/useQuestionCard";
import { WordReveal } from "./WordReveal";

export function QuestionCard() {
  const { visible, category, text, showWordReveal } = useQuestionCard();
  if (!visible) return null;

  return (
    <div className="question-card">
      <span className="question-category">{category}</span>
      {showWordReveal ? (
        <WordReveal />
      ) : (
        <p className="question-text-full">{text}</p>
      )}
    </div>
  );
}
