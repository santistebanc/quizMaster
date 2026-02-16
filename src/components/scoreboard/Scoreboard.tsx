import { useMemo } from "react";
import { useGame } from "../../GameContext";
import { useScoreboard } from "../../hooks/useScoreboard";
import { useEditablePlayerRow } from "../../hooks/useEditablePlayerRow";
import { getPlayerScoreBreakdowns, hasAdminUsers } from "../../shared";
import { ScoreboardRow } from "./ScoreboardRow";
import { ScoreBreakdown } from "./ScoreBreakdown";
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
              answerPoints={row.answerPoints}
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
  const { iconElement, nameElement, scoreElement } = useEditablePlayerRow({
    player: breakdown.player,
    totalPoints: breakdown.totalPoints,
    isAdmin,
    noAdmins,
    currentUserId,
    sendEvent,
    disconnected: breakdown.disconnected,
    disconnectedIconClassName: "score-breakdown-disconnected-icon",
  });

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
