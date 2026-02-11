import { UserTypeIcon } from "../icons/UserTypeIcons";

interface Props {
  name: string;
  isAdmin?: boolean;
  totalPoints: number;
}

export function RoundBoardRowWaiting({ name, isAdmin, totalPoints }: Props) {
  return (
    <div className="answer-row answer-row-waiting">
      <span className="answer-name-cell">
        <UserTypeIcon
          kind={isAdmin ? "admin" : "player"}
          className={`answer-name-icon ${isAdmin ? "answer-name-icon-admin" : ""}`}
          size={18}
        />
        <div className="answer-name">{name}</div>
      </span>
      <span className="answer-row-answer-cell" aria-hidden />
      <span className="answer-total">{totalPoints}</span>
    </div>
  );
}
