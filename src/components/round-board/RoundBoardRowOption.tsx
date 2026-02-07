import type { Answer, Question } from "../../shared/types";

interface Props {
  name: string;
  answer: Answer;
  question: Question | null;
  scoringDone: boolean;
  totalPoints: number;
}

export function RoundBoardRowOption({
  name,
  answer: a,
  question,
  scoringDone,
  totalPoints,
}: Props) {
  const optionCorrect = question && a.answerGiven === question.answer;

  return (
    <div className="answer-row answer-row-option">
      <span className="answer-name">{name}</span>
      <span
        className={`answer-option-box ${
          optionCorrect ? "answer-option-correct" : "answer-option-wrong"
        }`}
      >
        {a.answerGiven ?? "—"}
      </span>
      {scoringDone && a.evaluation && (
        <span
          className={`answer-points ${
            a.pointsGiven > 0
              ? "answer-points-positive"
              : a.pointsGiven < 0
                ? "answer-points-negative"
                : ""
          }`}
        >
          {a.pointsGiven > 0 ? "+" : ""}
          {a.pointsGiven}
        </span>
      )}
      <span className="answer-total">{totalPoints}</span>
    </div>
  );
}
