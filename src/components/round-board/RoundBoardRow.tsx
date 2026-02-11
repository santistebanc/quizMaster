import type { Answer, User, Question } from "../../shared";
import { RoundBoardRowWaiting } from "./RoundBoardRowWaiting";
import { RoundBoardRowBuzz } from "./RoundBoardRowBuzz";
import { RoundBoardRowOption } from "./RoundBoardRowOption";

interface Props {
  player: User;
  answer: Answer | undefined;
  /** 1-based place in buzzer queue (1st, 2nd, ...) when they have buzzed. */
  buzzPlace: number | undefined;
  isCurrent: boolean;
  isGivingAnswer: boolean;
  scoringDone: boolean;
  question: Question | null;
  totalPoints: number;
}

export function RoundBoardRow({
  player,
  answer,
  buzzPlace,
  isCurrent,
  isGivingAnswer,
  scoringDone,
  question,
  totalPoints,
}: Props) {
  if (!answer) {
    return (
      <RoundBoardRowWaiting
        name={player.name}
        isAdmin={player.isAdmin}
        totalPoints={totalPoints}
      />
    );
  }

  if (answer.buzzed) {
    return (
      <RoundBoardRowBuzz
        name={player.name}
        isAdmin={player.isAdmin}
        answer={answer}
        buzzPlace={buzzPlace}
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
      isAdmin={player.isAdmin}
      answer={answer}
      question={question}
      scoringDone={scoringDone}
      totalPoints={totalPoints}
    />
  );
}
