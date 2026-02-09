import { useCurrentGame } from "../../hooks/useCurrentGame";

export function CategoryRevealView() {
  const currentGame = useCurrentGame();
  if (!currentGame) return null;
  return (
    <div className="round-screen category-screen">
      <h1 className="category-text">{currentGame.question?.category ?? ""}</h1>
    </div>
  );
}
