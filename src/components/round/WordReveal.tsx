import { useCurrentGame } from "../../hooks/useCurrentGame";

export function WordReveal() {
  const currentGame = useCurrentGame();
  if (!currentGame?.question) return null;

  const { revealWords, revealIndex, questionPhase } = currentGame;
  const words = revealWords.length > 0 ? revealWords : currentGame.question.text.split(/\s+/);
  const allRevealed = !questionPhase;
  const lastVisibleIndex = allRevealed ? words.length - 1 : revealIndex;
  const visibleWords = words.slice(0, lastVisibleIndex + 1);
  const stoppedEarly = questionPhase && visibleWords.length < words.length;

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
