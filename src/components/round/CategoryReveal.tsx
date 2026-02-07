import { useCurrentGame } from "../../hooks/useCurrentGame";

export function CategoryReveal() {
  const data = useCurrentGame();
  if (!data) return null;
  return (
    <div className="round-screen category-screen">
      <p className="category-label">Category</p>
      <h1 className="category-text">{data.question?.category ?? ""}</h1>
    </div>
  );
}
