import type { Answer } from "../../shared/types";

interface Props {
  name: string;
  answer: Answer;
  isCurrent: boolean;
  isGivingAnswer: boolean;
  scoringDone: boolean;
  totalPoints: number;
}

export function RoundBoardRowBuzz({
  name,
  answer: a,
  isCurrent,
  isGivingAnswer,
  scoringDone,
  totalPoints,
}: Props) {
  const isCorrect = a.evaluation === "correct";
  const isWrong = a.evaluation === "wrong";

  return (
    <div className="answer-row answer-row-buzz">
      <span className="answer-name">{name}</span>

      {/* Just buzzed, not their turn */}
      {!a.answerGiven && !isCurrent && (
        <span className="answer-buzzer-icon" title="Buzzed">
          &#128276;
        </span>
      )}

      {/* Currently answering */}
      {!a.answerGiven && isCurrent && isGivingAnswer && (
        <span className="answer-status answer-status-answering">
          answering&hellip;
        </span>
      )}

      {/* Answer given, not yet evaluated */}
      {a.answerGiven && !a.evaluation && (
        <span className="answer-given">
          &ldquo;{a.answerGiven}&rdquo;
        </span>
      )}

      {/* Evaluated correct */}
      {a.answerGiven && isCorrect && (
        <>
          <span className="answer-given answer-given-correct">
            &ldquo;{a.answerGiven}&rdquo;
          </span>
          {scoringDone && (
            <span className="answer-points answer-points-positive">
              +{a.pointsGiven}
            </span>
          )}
        </>
      )}

      {/* Evaluated wrong */}
      {a.answerGiven && isWrong && (
        <>
          <span className="answer-given answer-given-wrong">
            &ldquo;{a.answerGiven}&rdquo;
          </span>
          <span className="answer-x">&#10007;</span>
          {scoringDone && (
            <span className="answer-points answer-points-negative">
              {a.pointsGiven}
            </span>
          )}
        </>
      )}

      <span className="answer-total">{totalPoints}</span>
    </div>
  );
}
