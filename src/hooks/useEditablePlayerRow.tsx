import type { ReactNode } from "react";
import { useRef, useState, useCallback } from "react";
import type { User, ClientMessage } from "../shared";
import { UserTypeIcon, DisconnectedIcon } from "../components/icons/UserTypeIcons";
import { AdminPrivilegeDropdown } from "../components/scoreboard/AdminPrivilegeDropdown";
import { updateStoredName } from "../utils/localStorage";
import { useEditableText } from "./useEditableText";
import { useEditableNumber } from "./useEditableNumber";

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
  const iconRef = useRef<HTMLSpanElement>(null);

  const isOwnUser = player.id === currentUserId;
  const canEditName = player.type === "player" && (isAdmin || isOwnUser);
  const canEditAdminPrivilege =
    player.type === "player" && ((isAdmin && !isOwnUser) || (noAdmins && isOwnUser));

  const onNameCommit = useCallback(
    (trimmed: string) => {
      if (trimmed && trimmed !== player.name) {
        sendEvent({ type: "userSetName", userId: player.id, name: trimmed });
        if (isOwnUser) updateStoredName(trimmed);
      }
    },
    [player.id, player.name, isOwnUser, sendEvent]
  );

  const nameEdit = useEditableText({
    value: player.name,
    onCommit: onNameCommit,
    canEdit: canEditName,
    maxLength: 20,
    normalizeOnCommit: (s) => s.trim(),
  });

  const onScoreCommit = useCallback(
    (points: number) => {
      sendEvent({ type: "userSetScore", userId: player.id, points });
    },
    [player.id, sendEvent]
  );

  const scoreEdit = useEditableNumber({
    value: totalPoints,
    onCommit: onScoreCommit,
    canEdit: isAdmin && player.type === "player",
  });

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

  const nameElement = nameEdit.isEditing ? (
    <input
      ref={nameEdit.inputRef}
      type="text"
      className="answer-name-input"
      value={nameEdit.tempValue}
      onChange={(e) => nameEdit.setTempValue(e.target.value)}
      onBlur={nameEdit.commit}
      onKeyDown={nameEdit.handleKeyDown}
      maxLength={20}
      aria-label="Edit name"
    />
  ) : (
    <div
      className={`answer-name ${nameEdit.canEdit ? "answer-name-editable" : ""}`}
      onClick={nameEdit.startEditing}
      role={nameEdit.canEdit ? "button" : undefined}
      tabIndex={nameEdit.canEdit ? 0 : undefined}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && nameEdit.canEdit) {
          e.preventDefault();
          nameEdit.startEditing();
        }
      }}
    >
      {nameEdit.displayValue}
    </div>
  );

  const scoreElement = scoreEdit.isEditing ? (
    <input
      ref={scoreEdit.inputRef}
      type="text"
      inputMode="numeric"
      className="answer-total-input"
      value={scoreEdit.tempValue}
      onChange={(e) => scoreEdit.setTempValue(e.target.value)}
      onBlur={scoreEdit.commit}
      onKeyDown={scoreEdit.handleKeyDown}
      step={1}
      pattern="[-0-9]*"
      aria-label="Edit score"
    />
  ) : (
    <span
      className={`answer-total ${scoreEdit.canEdit ? "answer-total-editable" : ""}`}
      onClick={scoreEdit.startEditing}
      role={scoreEdit.canEdit ? "button" : undefined}
      tabIndex={scoreEdit.canEdit ? 0 : undefined}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && scoreEdit.canEdit) {
          e.preventDefault();
          scoreEdit.startEditing();
        }
      }}
    >
      {scoreEdit.displayValue}
    </span>
  );

  return { iconElement, nameElement, scoreElement, rowClassName };
}
