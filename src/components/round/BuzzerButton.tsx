import { useBuzzerButton } from "../../hooks/useBuzzerButton";

export function BuzzerButton() {
  const { visible, alreadyBuzzed, placeLabel, onBuzz } = useBuzzerButton();
  if (!visible) return null;

  return (
    <button
      type="button"
      className="buzzer-btn"
      disabled={alreadyBuzzed}
      onClick={onBuzz}
      aria-disabled={alreadyBuzzed}
    >
      {alreadyBuzzed ? placeLabel : "BUZZ!"}
    </button>
  );
}
