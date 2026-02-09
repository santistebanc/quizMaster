import { useCurrentGame } from "../../hooks/useCurrentGame";

export function AnswerRevealView() {
  const currentGame = useCurrentGame();
  if (!currentGame) return null;
  return (
    <div className="round-screen correct-reveal-screen">
      <h1 className="correct-reveal-text">{currentGame.question?.answer ?? ""}</h1>
    </div>
  );
}
