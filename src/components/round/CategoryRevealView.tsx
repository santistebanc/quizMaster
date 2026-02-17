import { useCurrentGame } from "../../hooks/useCurrentGame";

export function CategoryRevealView() {
  const currentGame = useCurrentGame();
  const category = currentGame?.question?.category ?? "";
  if (!currentGame?.question) return null;

  return (
    <div className="round-screen category-screen">
      <h1 className="category-text">{category}</h1>
    </div>
  );
}
