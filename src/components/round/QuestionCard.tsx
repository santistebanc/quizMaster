import { useMemo } from "react";
import { useCurrentGame } from "../../hooks/useCurrentGame";
import { WordReveal } from "./WordReveal";

export function QuestionCard() {
  const currentGame = useCurrentGame();
  const view = useMemo(() => {
    if (!currentGame?.question) return { visible: false, category: "", text: "", showWordReveal: false };
    const { question, questionPhase, revealWords } = currentGame;
    return {
      visible: true,
      category: question.category,
      text: question.text,
      showWordReveal: Boolean(questionPhase && revealWords.length > 0),
    };
  }, [currentGame]);

  if (!view.visible) return null;

  return (
    <div className="question-card">
      <span className="question-category">{view.category}</span>
      {view.showWordReveal ? (
        <WordReveal />
      ) : (
        <p className="question-text-full">{view.text}</p>
      )}
    </div>
  );
}
