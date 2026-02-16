import type { ReactNode } from "react";

function OptionSelectedIcon() {
  return (
    <span className="answer-option-selected-icon" title="Selected an option" aria-hidden>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    </span>
  );
}

interface Props {
  iconElement: ReactNode;
  nameElement: ReactNode;
  scoreElement: ReactNode;
  extraClassName?: string;
  /** Show "selected an option" icon (only during OptionsReveal). */
  showOptionSelectedIcon?: boolean;
}

export function ScoreboardRowWaiting({ iconElement, nameElement, scoreElement, extraClassName, showOptionSelectedIcon }: Props) {
  return (
    <div className={`answer-row answer-row-waiting ${extraClassName || ""}`}>
      <span className="answer-name-cell">
        {iconElement}
        {nameElement}
        {showOptionSelectedIcon && <OptionSelectedIcon />}
      </span>
      <span className="answer-row-answer-cell" aria-hidden />
      {scoreElement}
    </div>
  );
}
