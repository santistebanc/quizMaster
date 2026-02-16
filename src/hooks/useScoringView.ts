import { useMemo } from "react";
import { getAnswerPoints } from "../shared";
import { useCurrentGame } from "./useCurrentGame";

export interface ScoringRow {
  playerId: string;
  name: string;
  answerGiven: string;
  evaluation: string | undefined;
  pointsGiven: number;
  total: number;
}

export interface UseScoringViewResult {
  visible: boolean;
  rows: ScoringRow[];
}

export function useScoringView(): UseScoringViewResult {
  const currentGame = useCurrentGame();

  return useMemo(() => {
    if (!currentGame) return { visible: false, rows: [] };

    const { players, roundAnswers, getPoints } = currentGame;
    const getPlayerName = (playerId: string) =>
      players.find((p) => p.id === playerId)?.name ?? playerId;

    const { game } = currentGame;
    const rows: ScoringRow[] = roundAnswers.map((a) => ({
      playerId: a.playerId,
      name: getPlayerName(a.playerId),
      answerGiven: a.answerGiven ?? "—",
      evaluation: a.evaluation,
      pointsGiven: getAnswerPoints(a, game.config),
      total: getPoints(a.playerId),
    }));

    return { visible: true, rows };
  }, [currentGame]);
}
