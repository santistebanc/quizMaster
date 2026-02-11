import { useOptionsRevealView } from "../../hooks/useOptionsRevealView";

export function OptionsRevealView() {
  const {
    visible,
    options,
    isSelected,
    optionsDisabled,
    onSelectOption,
  } = useOptionsRevealView();
  if (!visible) return null;

  return (
    <div className="round-screen options-screen">
      <div className="options-list">
        {options.map((opt: string) => (
          <button
            key={opt}
            className={`option-block ${isSelected(opt) ? "option-selected" : ""} ${
              optionsDisabled ? "option-disabled" : ""
            }`}
            disabled={optionsDisabled}
            onClick={() => onSelectOption(opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
