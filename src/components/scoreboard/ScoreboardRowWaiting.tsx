import type { ReactNode } from "react";
import { UserTypeIcon } from "../icons/UserTypeIcons";

interface Props {
  name: string;
  isAdmin?: boolean;
  totalPoints: number;
  action?: ReactNode;
}

export function ScoreboardRowWaiting({ name, isAdmin, totalPoints, action }: Props) {
  return (
    <div className={`answer-row answer-row-waiting ${action ? "answer-row-with-action" : ""}`}>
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
      {action && <span className="answer-row-action-cell">{action}</span>}
    </div>
  );
}
