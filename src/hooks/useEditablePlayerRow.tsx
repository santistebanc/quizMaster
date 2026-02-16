import type { ReactNode } from "react";
import { useRef, useState } from "react";
import type { User, ClientMessage } from "../shared";
import { UserTypeIcon, DisconnectedIcon } from "../components/icons/UserTypeIcons";
import { AdminPrivilegeDropdown } from "../components/scoreboard/AdminPrivilegeDropdown";
import { updateStoredName } from "../utils/localStorage";

export interface UseEditablePlayerRowParams {
  player: User;
  totalPoints: number;
  isAdmin?: boolean;
  noAdmins: boolean;
  currentUserId?: string;
  sendEvent: (event: ClientMessage["event"]) => void;
  disconnected?: boolean;
  /** Optional class for disconnected icon (e.g. "score-breakdown-disconnected-icon" for game-over breakdown). */
  disconnectedIconClassName?: string;
}

export interface UseEditablePlayerRowResult {
  iconElement: ReactNode;
  nameElement: ReactNode;
  scoreElement: ReactNode;
  rowClassName: string;
}

export function useEditablePlayerRow({
  player,
  totalPoints,
  isAdmin,
  noAdmins,
  currentUserId,
  sendEvent,
  disconnected,
  disconnectedIconClassName = "answer-row-disconnected-icon",
}: UseEditablePlayerRowParams): UseEditablePlayerRowResult {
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
  const canEditAdminPrivilege =
    player.type === "player" && ((isAdmin && !isOwnUser) || (noAdmins && isOwnUser));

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
      if (isOwnUser) updateStoredName(trimmed);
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
      onClick={() => canEditAdminPrivilege && setAdminDropdownOpen((o) => !o)}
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
        <DisconnectedIcon className={`answer-name-icon ${disconnectedIconClassName}`} size={18} />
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
      type="text"
      inputMode="numeric"
      className="answer-total-input"
      value={tempScore}
      onChange={(e) => setTempScore(e.target.value)}
      onBlur={handleScoreBlur}
      onKeyDown={handleScoreKeyDown}
      step={1}
      pattern="[-0-9]*"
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

  return { iconElement, nameElement, scoreElement, rowClassName };
}
