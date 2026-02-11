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
  /** 1-based place in buzzer queue; shown when they've buzzed but not yet given answer. */
  buzzPlace: number | undefined;
  isCurrent: boolean;
  isGivingAnswer: boolean;
  scoringDone: boolean;
  totalPoints: number;
}

export function RoundBoardRowBuzz({
  name,
  isAdmin,
  answer: a,
  buzzPlace,
  isCurrent,
  isGivingAnswer,
  scoringDone,
  totalPoints,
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
    <div className="answer-row answer-row-buzz">
      <span className="answer-name-cell">
        <UserTypeIcon
          kind={isAdmin ? "admin" : "player"}
          className={`answer-name-icon ${isAdmin ? "answer-name-icon-admin" : ""}`}
          size={18}
        />
        <div className="answer-name">{name}</div>
      </span>
      <div className="answer-row-answer-cell">
        {/* Buzzed, not yet given answer: show icon + place (1st, 2nd, 3rd, ...) */}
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
        {/* Answer given, not yet evaluated */}
        {a.answerGiven && !a.evaluation && (
          <span className="answer-given">
            &ldquo;{a.answerGiven}&rdquo;
            {pointsInline}
          </span>
        )}
        {/* Evaluated correct */}
        {a.answerGiven && isCorrect && (
          <span className="answer-given answer-given-correct">
            <CorrectIcon className="answer-status-icon" size={24} />
            &ldquo;{a.answerGiven}&rdquo;
            {pointsInline}
          </span>
        )}
        {/* Evaluated wrong */}
        {a.answerGiven && isWrong && (
          <span className="answer-given answer-given-wrong">
            <WrongIcon className="answer-status-icon" size={24} />
            &ldquo;{a.answerGiven}&rdquo;
            {pointsInline}
          </span>
        )}
      </div>
      <span className="answer-total">{totalPoints}</span>
    </div>
  );
}
