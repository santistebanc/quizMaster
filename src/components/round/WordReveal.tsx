import { useCurrentGame } from "../../hooks/useCurrentGame";

export function WordReveal() {
  const data = useCurrentGame();
  if (!data?.question) return null;

  const { revealWords, revealIndex, questionPhase } = data;
  const words = revealWords.length > 0 ? revealWords : data.question.text.split(/\s+/);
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
