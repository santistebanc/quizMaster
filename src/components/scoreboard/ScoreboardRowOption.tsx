import type { ReactNode } from "react";
import type { Answer, Question } from "../../shared";
import { CorrectIcon, WrongIcon } from "../icons/CorrectWrongIcons";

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
  answer: Answer;
  /** Derived from answer + config (for display). */
  answerPoints: number;
  question: Question | null;
  scoringDone: boolean;
  scoreElement: ReactNode;
  extraClassName?: string;
  /** Show the "selected an option" icon only during OptionsReveal */
  showOptionSelectedIcon?: boolean;
}

export function ScoreboardRowOption({
  iconElement,
  nameElement,
  answer: a,
  answerPoints,
  question,
  scoringDone: _scoringDone,
  scoreElement,
  extraClassName,
  showOptionSelectedIcon,
}: Props) {
  const hasSelected = a.answerGiven != null && a.answerGiven !== "";
  const optionCorrect = question && a.answerGiven === question.answer;

  const pointsInline =
    a.evaluation && answerPoints !== 0 ? (
      <span className="answer-points-inline">
        {answerPoints > 0 ? "+" : ""}
        {answerPoints}
      </span>
    ) : null;

  return (
    <div className={`answer-row answer-row-option ${extraClassName || ""}`}>
      <span className="answer-name-cell">
        {iconElement}
        {nameElement}
        {showOptionSelectedIcon && hasSelected && <OptionSelectedIcon />}
      </span>
      <span
        className={`answer-option-box answer-row-answer-cell ${
          optionCorrect ? "answer-option-correct" : "answer-option-wrong"
        }`}
      >
        {optionCorrect ? (
          <CorrectIcon className="answer-option-icon" size={24} />
        ) : (
          <WrongIcon className="answer-option-icon" size={24} />
        )}
        {a.answerGiven ?? "—"}
        {pointsInline}
      </span>
      {scoreElement}
    </div>
  );
}
