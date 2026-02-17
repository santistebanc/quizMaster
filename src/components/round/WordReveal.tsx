import { useMemo } from "react";
import { useCurrentGame } from "../../hooks/useCurrentGame";

export function WordReveal() {
  const currentGame = useCurrentGame();
  const { visible, visibleWords, stoppedEarly } = useMemo(() => {
    if (!currentGame?.question) return { visible: false, visibleWords: [] as string[], stoppedEarly: false };
    const { revealWords, revealIndex, questionPhase, question } = currentGame;
    const words = revealWords.length > 0 ? revealWords : question.text.split(/\s+/);
    const allRevealed = !questionPhase;
    const lastVisibleIndex = allRevealed ? words.length - 1 : revealIndex;
    const visibleWords = words.slice(0, lastVisibleIndex + 1);
    const stoppedEarly = questionPhase && visibleWords.length < words.length;
    return { visible: true, visibleWords, stoppedEarly };
  }, [currentGame]);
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
