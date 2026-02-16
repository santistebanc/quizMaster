import type { Answer, User, Question, ClientMessage } from "../../shared";
import { useEditablePlayerRow } from "../../hooks/useEditablePlayerRow";
import { ScoreboardRowWaiting } from "./ScoreboardRowWaiting";
import { ScoreboardRowBuzz } from "./ScoreboardRowBuzz";
import { ScoreboardRowOption } from "./ScoreboardRowOption";

interface Props {
  player: User;
  answer: Answer | undefined;
  answerPoints: number;
  buzzPlace: number | undefined;
  isCurrent: boolean;
  isGivingAnswer: boolean;
  scoringDone: boolean;
  question: Question | null;
  totalPoints: number;
  isAdmin?: boolean;
  noAdmins?: boolean;
  currentUserId?: string;
  sendEvent: (event: ClientMessage["event"]) => void;
  isOptionsReveal?: boolean;
  hasSelectedOption?: boolean;
  disconnected?: boolean;
}

export function ScoreboardRow({
  player,
  answer,
  answerPoints,
  buzzPlace,
  isCurrent,
  isGivingAnswer,
  scoringDone,
  question,
  totalPoints,
  isAdmin,
  noAdmins,
  currentUserId,
  sendEvent,
  isOptionsReveal,
  hasSelectedOption,
  disconnected,
}: Props) {
  const { iconElement, nameElement, scoreElement, rowClassName } = useEditablePlayerRow({
    player,
    totalPoints,
    isAdmin,
    noAdmins: noAdmins ?? false,
    currentUserId,
    sendEvent,
    disconnected,
  });

  if (!answer) {
    return (
      <ScoreboardRowWaiting
        iconElement={iconElement}
        nameElement={nameElement}
        scoreElement={scoreElement}
        extraClassName={rowClassName}
        showOptionSelectedIcon={isOptionsReveal && hasSelectedOption}
      />
    );
  }

  if (answer.buzzed) {
    return (
      <ScoreboardRowBuzz
        iconElement={iconElement}
        nameElement={nameElement}
        answer={answer}
        answerPoints={answerPoints}
        buzzPlace={buzzPlace}
        isCurrent={isCurrent}
        isGivingAnswer={isGivingAnswer}
        scoringDone={scoringDone}
        scoreElement={scoreElement}
        extraClassName={rowClassName}
      />
    );
  }

  return (
    <ScoreboardRowOption
      iconElement={iconElement}
      nameElement={nameElement}
      answer={answer}
      answerPoints={answerPoints}
      question={question}
      scoringDone={scoringDone}
      scoreElement={scoreElement}
      extraClassName={rowClassName}
      showOptionSelectedIcon={isOptionsReveal}
    />
  );
}
