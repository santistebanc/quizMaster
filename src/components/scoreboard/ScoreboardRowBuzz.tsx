import type { ReactNode } from "react";
import type { Answer } from "../../shared";
import { BuzzerIcon } from "../icons/BuzzerIcon";
import { CorrectIcon, WrongIcon } from "../icons/CorrectWrongIcons";

function placeLabel(place: number): string {
  return place === 1 ? "1st" : place === 2 ? "2nd" : place === 3 ? "3rd" : `${place}th`;
}

interface Props {
  iconElement: ReactNode;
  nameElement: ReactNode;
  answer: Answer;
  /** Derived from answer + config (for display). */
  answerPoints: number;
  buzzPlace: number | undefined;
  isCurrent: boolean;
  isGivingAnswer: boolean;
  scoringDone: boolean;
  scoreElement: ReactNode;
  extraClassName?: string;
}

export function ScoreboardRowBuzz({
  iconElement,
  nameElement,
  answer: a,
  answerPoints,
  buzzPlace,
  isCurrent,
  isGivingAnswer,
  scoringDone: _scoringDone,
  scoreElement,
  extraClassName,
}: Props) {
  const isCorrect = a.evaluation === "correct";
  const isWrong = a.evaluation === "wrong";

  const pointsInline =
    a.evaluation && answerPoints !== 0 ? (
      <span className="answer-points-inline">
        {answerPoints > 0 ? "+" : ""}
        {answerPoints}
      </span>
    ) : null;

  const showPlace = !a.answerGiven && buzzPlace != null;

  return (
    <div className={`answer-row answer-row-buzz ${extraClassName || ""}`}>
      <span className="answer-name-cell">
        {iconElement}
        {nameElement}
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
      {scoreElement}
    </div>
  );
}
