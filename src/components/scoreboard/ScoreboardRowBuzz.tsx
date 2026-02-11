import type { ReactNode } from "react";
import type { Answer } from "../../shared";
import { BuzzerIcon } from "../icons/BuzzerIcon";
import { CorrectIcon, WrongIcon } from "../icons/CorrectWrongIcons";
import { UserTypeIcon } from "../icons/UserTypeIcons";

function placeLabel(place: number): string {
  return place === 1 ? "1st" : place === 2 ? "2nd" : place === 3 ? "3rd" : `${place}th`;
}

interface Props {
  name: string;
  isAdmin?: boolean;
  answer: Answer;
  buzzPlace: number | undefined;
  isCurrent: boolean;
  isGivingAnswer: boolean;
  scoringDone: boolean;
  totalPoints: number;
  action?: ReactNode;
}

export function ScoreboardRowBuzz({
  name,
  isAdmin,
  answer: a,
  buzzPlace,
  isCurrent,
  isGivingAnswer,
  scoringDone: _scoringDone,
  totalPoints,
  action,
}: Props) {
  const isCorrect = a.evaluation === "correct";
  const isWrong = a.evaluation === "wrong";

  const pointsInline =
    a.evaluation && a.pointsGiven !== 0 ? (
      <span className="answer-points-inline">
        {a.pointsGiven > 0 ? "+" : ""}
        {a.pointsGiven}
      </span>
    ) : null;

  const showPlace = !a.answerGiven && buzzPlace != null;

  return (
    <div className={`answer-row answer-row-buzz ${action ? "answer-row-with-action" : ""}`}>
      <span className="answer-name-cell">
        <UserTypeIcon
          kind={isAdmin ? "admin" : "player"}
          className={`answer-name-icon ${isAdmin ? "answer-name-icon-admin" : ""}`}
          size={18}
        />
        <div className="answer-name">{name}</div>
      </span>
      <div className="answer-row-answer-cell">
        {showPlace && !isCurrent && (
          <span className="answer-buzzer-place-wrap" title={`Place ${buzzPlace} in line`}>
            <BuzzerIcon className="answer-buzzer-place-icon" size={18} />
            <span className="answer-buzzer-place">{placeLabel(buzzPlace)}</span>
          </span>
        )}
        {showPlace && isCurrent && !isGivingAnswer && (
          <span className="answer-buzzer-place-wrap" title={`Place ${buzzPlace} in line`}>
            <BuzzerIcon className="answer-buzzer-place-icon" size={18} />
            <span className="answer-buzzer-place">{placeLabel(buzzPlace)}</span>
          </span>
        )}
        {showPlace && isCurrent && isGivingAnswer && (
          <>
            <span className="answer-buzzer-place-wrap" title="First in line">
              <BuzzerIcon className="answer-buzzer-place-icon" size={18} />
              <span className="answer-buzzer-place">{placeLabel(buzzPlace!)}</span>
            </span>
            <span className="answer-status answer-status-answering">
              answering&hellip;
            </span>
          </>
        )}
        {a.answerGiven && !a.evaluation && (
          <span className="answer-given">
            &ldquo;{a.answerGiven}&rdquo;
            {pointsInline}
          </span>
        )}
        {a.answerGiven && isCorrect && (
          <span className="answer-given answer-given-correct">
            <CorrectIcon className="answer-status-icon" size={24} />
            &ldquo;{a.answerGiven}&rdquo;
            {pointsInline}
          </span>
        )}
        {a.answerGiven && isWrong && (
          <span className="answer-given answer-given-wrong">
            <WrongIcon className="answer-status-icon" size={24} />
            &ldquo;{a.answerGiven}&rdquo;
            {pointsInline}
          </span>
        )}
      </div>
      <span className="answer-total">{totalPoints}</span>
      {action && <span className="answer-row-action-cell">{action}</span>}
    </div>
  );
}
