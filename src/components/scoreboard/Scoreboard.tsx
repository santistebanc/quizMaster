import { useMemo, useRef, useState } from "react";
import { useGame } from "../../GameContext";
import { useScoreboard } from "../../hooks/useScoreboard";
import { getPlayerScoreBreakdowns, hasAdminUsers } from "../../shared";
import { ScoreboardRow } from "./ScoreboardRow";
import { ScoreBreakdown } from "./ScoreBreakdown";
import { UserTypeIcon, DisconnectedIcon } from "../icons/UserTypeIcons";
import { AdminPrivilegeDropdown } from "./AdminPrivilegeDropdown";
import { updateStoredName } from "../../utils/localStorage";
import "./Scoreboard.css";

export function Scoreboard() {
  const { rows } = useScoreboard();
  const { game, isAdmin, sendEvent, userId } = useGame();
  const isGameOver = game?.state === "GameOver";
  const isOptionsReveal = game?.state === "OptionsReveal";
  const noAdmins = game ? !hasAdminUsers(game) : false;

  const breakdowns = useMemo(
    () => (game && isGameOver ? getPlayerScoreBreakdowns(game) : []),
    [game, isGameOver]
  );

  if (rows === null) return null;

  if (isGameOver && breakdowns.length > 0) {
    return <GameOverScoreboard breakdowns={breakdowns} isAdmin={isAdmin} noAdmins={noAdmins} currentUserId={userId ?? undefined} sendEvent={sendEvent} />;
  }

  return (
    <div className="answers-panel">
      {rows.length === 0 ? (
        <p className="scoreboard-empty">No players in the room.</p>
      ) : (
        <div className="answers-list">
          {rows.map((row) => (
            <ScoreboardRow
              key={row.player.id}
              player={row.player}
              answer={row.answer}
              buzzPlace={row.buzzPlace}
              isCurrent={row.isCurrent}
              isGivingAnswer={row.isGivingAnswer}
              scoringDone={row.scoringDone}
              question={row.question}
              totalPoints={row.totalPoints}
              isAdmin={isAdmin}
              noAdmins={noAdmins}
              currentUserId={userId ?? undefined}
              sendEvent={sendEvent}
              isOptionsReveal={isOptionsReveal}
              hasSelectedOption={row.hasSelectedOption}
              disconnected={row.disconnected}
            />
          ))}
        </div>
      )}
    </div>
  );
}

interface GameOverScoreboardProps {
  breakdowns: ReturnType<typeof getPlayerScoreBreakdowns>;
  isAdmin?: boolean;
  noAdmins: boolean;
  currentUserId?: string;
  sendEvent: ReturnType<typeof useGame>["sendEvent"];
}

type BreakdownItem = ReturnType<typeof getPlayerScoreBreakdowns>[number];

function GameOverScoreboardRow({
  breakdown,
  isAdmin,
  noAdmins,
  currentUserId,
  sendEvent,
}: {
  breakdown: BreakdownItem;
  isAdmin?: boolean;
  noAdmins: boolean;
  currentUserId?: string;
  sendEvent: ReturnType<typeof useGame>["sendEvent"];
}) {
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(breakdown.player.name);
  const [editingScore, setEditingScore] = useState(false);
  const [tempScore, setTempScore] = useState(String(breakdown.totalPoints));
  const iconRef = useRef<HTMLSpanElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const scoreInputRef = useRef<HTMLInputElement>(null);

  const isOwnUser = breakdown.player.id === currentUserId;
  const canEditName = breakdown.player.type === "player" && (isAdmin || isOwnUser);
  const canEditAdminPrivilege =
    breakdown.player.type === "player" && ((isAdmin && !isOwnUser) || (noAdmins && isOwnUser));

  const handleNameClick = () => {
    if (canEditName) {
      setTempName(breakdown.player.name);
      setEditingName(true);
      setTimeout(() => nameInputRef.current?.focus(), 0);
    }
  };

  const handleNameBlur = () => {
    const trimmed = tempName.trim();
    if (trimmed && trimmed !== breakdown.player.name) {
      sendEvent({ type: "userSetName", userId: breakdown.player.id, name: trimmed });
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
      setTempName(breakdown.player.name);
      setEditingName(false);
    }
  };

  const handleScoreClick = () => {
    if (isAdmin && breakdown.player.type === "player") {
      setTempScore(String(breakdown.totalPoints));
      setEditingScore(true);
      setTimeout(() => scoreInputRef.current?.select(), 0);
    }
  };

  const handleScoreBlur = () => {
    const parsed = parseInt(tempScore, 10);
    if (!isNaN(parsed) && parsed !== breakdown.totalPoints) {
      sendEvent({ type: "userSetScore", userId: breakdown.player.id, points: parsed });
    }
    setEditingScore(false);
  };

  const handleScoreKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      scoreInputRef.current?.blur();
    }
    if (e.key === "Escape") {
      setTempScore(String(breakdown.totalPoints));
      setEditingScore(false);
    }
  };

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
      {breakdown.disconnected ? (
        <DisconnectedIcon
          className="answer-name-icon score-breakdown-disconnected-icon"
          size={18}
        />
      ) : (
        <UserTypeIcon
          kind={breakdown.player.isAdmin ? "admin" : "player"}
          className={`answer-name-icon ${breakdown.player.isAdmin ? "answer-name-icon-admin" : ""}`}
          size={18}
        />
      )}
      {adminDropdownOpen && canEditAdminPrivilege && (
        <AdminPrivilegeDropdown
          userId={breakdown.player.id}
          currentIsAdmin={breakdown.player.isAdmin}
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
      {breakdown.player.name}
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
      className={`answer-total ${isAdmin && breakdown.player.type === "player" ? "answer-total-editable" : ""}`}
      onClick={handleScoreClick}
      role={isAdmin && breakdown.player.type === "player" ? "button" : undefined}
      tabIndex={isAdmin && breakdown.player.type === "player" ? 0 : undefined}
      onKeyDown={(e) => {
        if ((e.key === "Enter" || e.key === " ") && isAdmin && breakdown.player.type === "player") {
          e.preventDefault();
          handleScoreClick();
        }
      }}
    >
      {breakdown.totalPoints}
    </span>
  );

  return (
    <ScoreBreakdown
      iconElement={iconElement}
      nameElement={nameElement}
      player={breakdown.player}
      items={breakdown.items}
      totalPoints={breakdown.totalPoints}
      scoreElement={scoreElement}
      disconnected={breakdown.disconnected}
    />
  );
}

function GameOverScoreboard({ breakdowns, isAdmin, noAdmins, currentUserId, sendEvent }: GameOverScoreboardProps) {
  return (
    <div className="answers-panel">
      <div className="answers-list">
        {breakdowns.map((breakdown) => (
          <GameOverScoreboardRow
            key={breakdown.player.id}
            breakdown={breakdown}
            isAdmin={isAdmin}
            noAdmins={noAdmins}
            currentUserId={currentUserId}
            sendEvent={sendEvent}
          />
        ))}
      </div>
    </div>
  );
}
