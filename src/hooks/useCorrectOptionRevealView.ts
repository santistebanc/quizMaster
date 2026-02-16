import { useMemo } from "react";
import { useGame } from "../GameContext";
import { useCurrentGame } from "./useCurrentGame";
import type { Answer } from "../shared";

export interface OptionResultRow {
  option: string;
  isCorrect: boolean;
  isMyWrongChoice: boolean;
  playersWhoChose: (Answer & { playerId: string })[];
}

export interface UseCorrectOptionRevealViewResult {
  visible: boolean;
  optionRows: OptionResultRow[];
  getPlayerName: (playerId: string) => string;
}

export function useCorrectOptionRevealView(): UseCorrectOptionRevealViewResult {
  const { userId } = useGame();
  const currentGame = useCurrentGame();

  return useMemo(() => {
    if (!currentGame?.question) {
      return { visible: false, optionRows: [], getPlayerName: () => "" };
    }

    const { question, selectedOptions, players } = currentGame;
    const myOptionAnswer = userId
      ? selectedOptions.find((a) => a.playerId === userId)
      : undefined;
    const mySelectedOption = myOptionAnswer?.answerGiven;

    const optionRows: OptionResultRow[] = question.options.map((opt) => {
      const isCorrect = opt === question.answer;
      const isMyWrongChoice =
        !isCorrect && userId != null && opt === mySelectedOption;
      const playersWhoChose = selectedOptions.filter(
        (a) => a.answerGiven === opt
      );
      return { option: opt, isCorrect, isMyWrongChoice, playersWhoChose };
    });

    const getPlayerName = (playerId: string) =>
      players.find((p) => p.id === playerId)?.name ?? playerId;

    return {
      visible: true,
      optionRows,
      getPlayerName,
    };
  }, [currentGame, userId]);
}
