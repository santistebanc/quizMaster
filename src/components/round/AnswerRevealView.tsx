import { useMemo } from "react";
import { useCurrentGame } from "../../hooks/useCurrentGame";

export function AnswerRevealView() {
  const currentGame = useCurrentGame();
  const { visible, answer } = useMemo(
    () =>
      !currentGame
        ? { visible: false, answer: "" }
        : { visible: true, answer: currentGame.question?.answer ?? "" },
    [currentGame]
  );
  if (!visible) return null;

  return (
    <div className="round-screen correct-reveal-screen">
      <h1 className="correct-reveal-text">{answer}</h1>
    </div>
  );
}
