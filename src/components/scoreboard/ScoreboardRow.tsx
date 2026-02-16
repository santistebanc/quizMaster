import { useRef, useState } from "react";
import type { Answer, User, Question, ClientMessage } from "../../shared";
import { UserTypeIcon, DisconnectedIcon } from "../icons/UserTypeIcons";
import { ScoreboardRowWaiting } from "./ScoreboardRowWaiting";
import { ScoreboardRowBuzz } from "./ScoreboardRowBuzz";
import { ScoreboardRowOption } from "./ScoreboardRowOption";
import { AdminPrivilegeDropdown } from "./AdminPrivilegeDropdown";
import { updateStoredName } from "../../utils/localStorage";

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
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(player.name);
  const [editingScore, setEditingScore] = useState(false);
  const [tempScore, setTempScore] = useState(String(totalPoints));
  const iconRef = useRef<HTMLSpanElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const scoreInputRef = useRef<HTMLInputElement>(null);

  const isOwnUser = player.id === currentUserId;
  const canEditName = player.type === "player" && (isAdmin || isOwnUser);

  const handleNameClick = () => {
    if (canEditName) {
      setTempName(player.name);
      setEditingName(true);
      setTimeout(() => nameInputRef.current?.focus(), 0);
    }
  };

  const handleNameBlur = () => {
    const trimmed = tempName.trim();
    if (trimmed && trimmed !== player.name) {
      sendEvent({ type: "userSetName", userId: player.id, name: trimmed });
      if (isOwnUser) {
        updateStoredName(trimmed);
      }
    }
    setEditingName(false);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      nameInputRef.current?.blur();
    }
    if (e.key === "Escape") {
      setTempName(player.name);
      setEditingName(false);
    }
  };

  const handleScoreClick = () => {
    if (isAdmin && player.type === "player") {
      setTempScore(String(totalPoints));
      setEditingScore(true);
      setTimeout(() => scoreInputRef.current?.select(), 0);
    }
  };

  const handleScoreBlur = () => {
    const parsed = parseInt(tempScore, 10);
    if (!isNaN(parsed) && parsed !== totalPoints) {
      sendEvent({ type: "userSetScore", userId: player.id, points: parsed });
    }
    setEditingScore(false);
  };

  const handleScoreKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      scoreInputRef.current?.blur();
    }
    if (e.key === "Escape") {
      setTempScore(String(totalPoints));
      setEditingScore(false);
    }
  };

  const canEditAdminPrivilege = player.type === "player" && (
    (isAdmin && !isOwnUser) || (noAdmins && isOwnUser)
  );

  // Pass isOwnUser to child components for highlighting
  const rowClassName = [
    isOwnUser && "current-user",
    disconnected && "answer-row-disconnected",
  ]
    .filter(Boolean)
    .join(" ");

  const iconElement = (
    <span
      ref={iconRef}
      className={`answer-name-icon-wrapper ${canEditAdminPrivilege ? "answer-name-icon-clickable" : ""}`}
      onClick={() => {
        if (canEditAdminPrivilege) {
          setAdminDropdownOpen((o) => !o);
        }
      }}
      role={canEditAdminPrivilege ? "button" : undefined}
      tabIndex={canEditAdminPrivilege ? 0 : undefined}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && canEditAdminPrivilege) {
          e.preventDefault();
          setAdminDropdownOpen((o) => !o);
        }
      }}
      aria-label={canEditAdminPrivilege ? "Change admin privilege" : undefined}
      aria-haspopup={canEditAdminPrivilege ? "menu" : undefined}
      aria-expanded={canEditAdminPrivilege ? adminDropdownOpen : undefined}
    >
      {disconnected ? (
        <DisconnectedIcon
          className="answer-name-icon answer-row-disconnected-icon"
          size={18}
        />
      ) : (
        <UserTypeIcon
          kind={player.isAdmin ? "admin" : "player"}
          className={`answer-name-icon ${player.isAdmin ? "answer-name-icon-admin" : ""}`}
          size={18}
        />
      )}
      {adminDropdownOpen && canEditAdminPrivilege && (
        <AdminPrivilegeDropdown
          userId={player.id}
          currentIsAdmin={player.isAdmin}
          sendEvent={sendEvent}
          onClose={() => setAdminDropdownOpen(false)}
          anchorRef={iconRef}
        />
      )}
    </span>
  );

  const nameElement = editingName ? (
    <input
      ref={nameInputRef}
      type="text"
      className="answer-name-input"
      value={tempName}
      onChange={(e) => setTempName(e.target.value.slice(0, 20))}
      onBlur={handleNameBlur}
      onKeyDown={handleNameKeyDown}
      maxLength={20}
      aria-label="Edit name"
    />
  ) : (
    <div
      className={`answer-name ${canEditName ? "answer-name-editable" : ""}`}
      onClick={handleNameClick}
      role={canEditName ? "button" : undefined}
      tabIndex={canEditName ? 0 : undefined}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && canEditName) {
          e.preventDefault();
          handleNameClick();
        }
      }}
    >
      {player.name}
    </div>
  );

  const scoreElement = editingScore ? (
    <input
      ref={scoreInputRef}
      type="number"
      className="answer-total-input"
      value={tempScore}
      onChange={(e) => setTempScore(e.target.value)}
      onBlur={handleScoreBlur}
      onKeyDown={handleScoreKeyDown}
      step="1"
      aria-label="Edit score"
    />
  ) : (
    <span
      className={`answer-total ${isAdmin && player.type === "player" ? "answer-total-editable" : ""}`}
      onClick={handleScoreClick}
      role={isAdmin && player.type === "player" ? "button" : undefined}
      tabIndex={isAdmin && player.type === "player" ? 0 : undefined}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && isAdmin && player.type === "player") {
          e.preventDefault();
          handleScoreClick();
        }
      }}
    >
      {totalPoints}
    </span>
  );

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
      question={question}
      scoringDone={scoringDone}
      scoreElement={scoreElement}
      extraClassName={rowClassName}
      showOptionSelectedIcon={isOptionsReveal}
    />
  );
}
