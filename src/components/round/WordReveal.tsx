import { useCurrentGame } from "../../hooks/useCurrentGame";

export function WordReveal() {
  const currentGame = useCurrentGame();
  if (!currentGame?.question) return null;

  const { revealWords, revealIndex, questionPhase } = currentGame;
  const words = revealWords.length > 0 ? revealWords : currentGame.question.text.split(/\s+/);
  const allRevealed = !questionPhase;

  return (
    <p className="question-text">
      {words.map((word: string, i: number) => (
        <span
          key={i}
          className={`word ${allRevealed || i <= revealIndex ? "revealed" : "hidden"}`}
        >
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
