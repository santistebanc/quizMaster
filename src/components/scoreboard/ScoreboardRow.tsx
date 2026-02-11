import { useRef, useState } from "react";
import type { Answer, User, Question, ClientMessage } from "../../shared";
import { MoreVerticalIcon } from "../icons/MoreVerticalIcon";
import { ScoreboardRowWaiting } from "./ScoreboardRowWaiting";
import { ScoreboardRowBuzz } from "./ScoreboardRowBuzz";
import { ScoreboardRowOption } from "./ScoreboardRowOption";
import { UserActionsPopover } from "./UserActionsPopover";

interface Props {
  player: User;
  answer: Answer | undefined;
  buzzPlace: number | undefined;
  isCurrent: boolean;
  isGivingAnswer: boolean;
  scoringDone: boolean;
  question: Question | null;
  totalPoints: number;
  isAdmin?: boolean;
  sendEvent: (event: ClientMessage["event"]) => void;
}

export function ScoreboardRow({
  player,
  answer,
  buzzPlace,
  isCurrent,
  isGivingAnswer,
  scoringDone,
  question,
  totalPoints,
  isAdmin,
  sendEvent,
}: Props) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const actionRef = useRef<HTMLButtonElement>(null);

  const actionNode = isAdmin && player.type === "player" ? (
    <span className="answer-row-action-cell">
      <button
        ref={actionRef}
        type="button"
        className="answer-row-action-btn"
        onClick={() => setPopoverOpen((o) => !o)}
        aria-label="User actions"
        aria-haspopup="menu"
        aria-expanded={popoverOpen}
      >
        <MoreVerticalIcon size={18} />
      </button>
      {popoverOpen && (
        <UserActionsPopover
          player={player}
          totalPoints={totalPoints}
          sendEvent={sendEvent}
          onClose={() => setPopoverOpen(false)}
          anchorRef={actionRef}
        />
      )}
    </span>
  ) : undefined;

  if (!answer) {
    return (
      <ScoreboardRowWaiting
        name={player.name}
        isAdmin={player.isAdmin}
        totalPoints={totalPoints}
        action={actionNode}
      />
    );
  }

  if (answer.buzzed) {
    return (
      <ScoreboardRowBuzz
        name={player.name}
        isAdmin={player.isAdmin}
        answer={answer}
        buzzPlace={buzzPlace}
        isCurrent={isCurrent}
        isGivingAnswer={isGivingAnswer}
        scoringDone={scoringDone}
        totalPoints={totalPoints}
        action={actionNode}
      />
    );
  }

  return (
    <ScoreboardRowOption
      name={player.name}
      isAdmin={player.isAdmin}
      answer={answer}
      question={question}
      scoringDone={scoringDone}
      totalPoints={totalPoints}
      action={actionNode}
    />
  );
}
