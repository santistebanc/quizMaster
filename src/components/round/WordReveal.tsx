import { useWordReveal } from "../../hooks/useWordReveal";

export function WordReveal() {
  const { visible, visibleWords, stoppedEarly } = useWordReveal();
  if (!visible) return null;

  return (
    <p className="question-text">
      {visibleWords.map((word: string, i: number) => (
        <span key={i} className="word revealed">
          {word}{" "}
        </span>
      ))}
      {stoppedEarly && (
        <span className="question-text-ellipsis" aria-hidden>
          ...
        </span>
      )}
    </p>
  );
}
