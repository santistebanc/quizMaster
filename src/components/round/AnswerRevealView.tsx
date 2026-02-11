import { useAnswerRevealView } from "../../hooks/useAnswerRevealView";

export function AnswerRevealView() {
  const { visible, answer } = useAnswerRevealView();
  if (!visible) return null;

  return (
    <div className="round-screen correct-reveal-screen">
      <h1 className="correct-reveal-text">{answer}</h1>
    </div>
  );
}
