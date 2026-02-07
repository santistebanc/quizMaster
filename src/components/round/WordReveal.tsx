import { useGame } from "../../GameContext";
import { getCurrentQuestion } from "../../shared/gameLogic";

export function WordReveal() {
  const { game, revealContext } = useGame();
  if (!game) return null;
  const question = getCurrentQuestion(game);
  if (!question) return null;

  const words = revealContext?.words ?? question.text.split(/\s+/);
  const currentIdx = revealContext?.currentWordIndex ?? -1;
  const allRevealed = !revealContext;

  return (
    <p className="question-text">
      {words.map((word: string, i: number) => (
        <span
          key={i}
          className={`word ${allRevealed || i <= currentIdx ? "revealed" : "hidden"}`}
        >
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
