import { useCurrentGame } from "../../hooks/useCurrentGame";

export function CorrectOptionRevealView() {
  const data = useCurrentGame();
  if (!data) return null;
  return (
    <div className="round-screen correct-reveal-screen">
      <p className="correct-reveal-label">The correct answer is</p>
      <h1 className="correct-reveal-text">{data.question?.answer ?? ""}</h1>
    </div>
  );
}
