import type { ReactNode } from "react";
import type { User } from "../../shared";
import { CorrectIcon, WrongIcon } from "../icons/CorrectWrongIcons";

export interface BreakdownItem {
  label: string;
  answerGiven?: string;
  evaluation?: "correct" | "wrong";
  points: number;
  isAdjustment?: boolean;
}

interface Props {
  iconElement: ReactNode;
  nameElement: ReactNode;
  player: User;
  items: BreakdownItem[];
  totalPoints: number;
  scoreElement: ReactNode;
  disconnected?: boolean;
}

export function ScoreBreakdown({
  iconElement,
  nameElement,
  items,
  scoreElement,
  disconnected,
}: Props) {
  return (
    <div className={`score-breakdown ${disconnected ? "score-breakdown-disconnected" : ""}`}>
      <div className="score-breakdown-header">
        <span className="answer-name-cell">
          {iconElement}
          {nameElement}
        </span>
        {scoreElement}
      </div>
      <div className="score-breakdown-items">
        {items.map((item, idx) => {
          const labelParts = item.label.split("|");
          const hasMultiPart = labelParts.length === 2;
          
          return (
            <div
              key={idx}
              className={`score-breakdown-item ${item.isAdjustment ? "score-breakdown-adjustment" : ""}`}
            >
              {hasMultiPart ? (
                <span className="score-breakdown-label">
                  <span className="score-breakdown-round">{labelParts[0]}</span>
                  <span className="score-breakdown-category">{labelParts[1]}</span>
                </span>
              ) : (
                <span className="score-breakdown-label">{item.label}</span>
              )}
            {item.answerGiven ? (
              <span className="score-breakdown-answer">
                {item.evaluation === "correct" && (
                  <CorrectIcon className="score-breakdown-icon" size={16} />
                )}
                {item.evaluation === "wrong" && (
                  <WrongIcon className="score-breakdown-icon" size={16} />
                )}
                &ldquo;{item.answerGiven}&rdquo;
              </span>
            ) : (
              <span className="score-breakdown-answer" aria-hidden="true" />
            )}
            <span
              className={`score-breakdown-points ${
                item.points > 0
                  ? "score-breakdown-points-positive"
                  : item.points < 0
                    ? "score-breakdown-points-negative"
                    : ""
              }`}
            >
              {item.points > 0 ? "+" : ""}
              {item.points}
            </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
