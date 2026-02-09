import "./DynamicBackground.css";

export function DynamicBackground() {
  return (
    <div className="dynamic-bg" aria-hidden>
      <div className="dynamic-bg-grid" />
      <div className="dynamic-bg-grid" />
    </div>
  );
}
