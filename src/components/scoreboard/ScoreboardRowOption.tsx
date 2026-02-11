import type { ReactNode } from "react";
import type { Answer, Question } from "../../shared";
import { CorrectIcon, WrongIcon } from "../icons/CorrectWrongIcons";
import { UserTypeIcon } from "../icons/UserTypeIcons";

interface Props {
  name: string;
  isAdmin?: boolean;
  answer: Answer;
  question: Question | null;
  scoringDone: boolean;
  totalPoints: number;
  action?: ReactNode;
}

export function ScoreboardRowOption({
  name,
  isAdmin,
  answer: a,
  question,
  scoringDone: _scoringDone,
  totalPoints,
  action,
}: Props) {
  const optionCorrect = question && a.answerGiven === question.answer;

  const pointsInline =
    a.evaluation && a.pointsGiven !== 0 ? (
      <span className="answer-points-inline">
        {a.pointsGiven > 0 ? "+" : ""}
        {a.pointsGiven}
      </span>
    ) : null;

  return (
    <div className={`answer-row answer-row-option ${action ? "answer-row-with-action" : ""}`}>
      <span className="answer-name-cell">
        <UserTypeIcon
          kind={isAdmin ? "admin" : "player"}
          className={`answer-name-icon ${isAdmin ? "answer-name-icon-admin" : ""}`}
          size={18}
        />
        <div className="answer-name">{name}</div>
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
      <span className="answer-total">{totalPoints}</span>
      {action && <span className="answer-row-action-cell">{action}</span>}
    </div>
  );
}
