import type { Answer, User, Question } from "../../shared/types";
import { RoundBoardRowWaiting } from "./RoundBoardRowWaiting";
import { RoundBoardRowBuzz } from "./RoundBoardRowBuzz";
import { RoundBoardRowOption } from "./RoundBoardRowOption";

interface Props {
  player: User;
  answer: Answer | undefined;
  isCurrent: boolean;
  isGivingAnswer: boolean;
  scoringDone: boolean;
  question: Question | null;
  totalPoints: number;
}

export function RoundBoardRow({
  player,
  answer,
  isCurrent,
  isGivingAnswer,
  scoringDone,
  question,
  totalPoints,
}: Props) {
  if (!answer) {
    return (
      <RoundBoardRowWaiting name={player.name} totalPoints={totalPoints} />
    );
  }

  if (answer.buzzed) {
    return (
      <RoundBoardRowBuzz
        name={player.name}
        answer={answer}
        isCurrent={isCurrent}
        isGivingAnswer={isGivingAnswer}
        scoringDone={scoringDone}
        totalPoints={totalPoints}
      />
    );
  }

  return (
    <RoundBoardRowOption
      name={player.name}
      answer={answer}
      question={question}
      scoringDone={scoringDone}
      totalPoints={totalPoints}
    />
  );
}
