import { useCategoryRevealView } from "../../hooks/useCategoryRevealView";

export function CategoryRevealView() {
  const { visible, category } = useCategoryRevealView();
  if (!visible) return null;

  return (
    <div className="round-screen category-screen">
      <h1 className="category-text">{category}</h1>
    </div>
  );
}
