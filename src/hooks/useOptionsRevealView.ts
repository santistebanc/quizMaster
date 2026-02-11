import { useMemo, useCallback } from "react";
import { useGame } from "../GameContext";
import { useCurrentGame } from "./useCurrentGame";

export interface UseOptionsRevealViewResult {
  visible: boolean;
  options: string[];
  isSelected: (opt: string) => boolean;
  optionsDisabled: boolean;
  onSelectOption: (opt: string) => void;
}

export function useOptionsRevealView(): UseOptionsRevealViewResult {
  const { userId, isPlayer, sendEvent } = useGame();
  const currentGame = useCurrentGame();

  const { visible, options, myAnswer, optionsDisabled } = useMemo(() => {
    if (!currentGame?.question) {
      return {
        visible: false,
        options: [],
        myAnswer: undefined as { answerGiven?: string } | undefined,
        optionsDisabled: true,
      };
    }
    const { question, roundAnswers } = currentGame;
    const myAnswer = roundAnswers.find((a) => a.playerId === userId);
    const hasAnsweredViaBuzzer = roundAnswers.some(
      (a) =>
        a.playerId === userId &&
        a.buzzed &&
        a.answerGiven != null &&
        a.answerGiven !== ""
    );
    const optionsDisabled = !isPlayer || hasAnsweredViaBuzzer;
    return {
      visible: true,
      options: question.options,
      myAnswer,
      optionsDisabled,
    };
  }, [currentGame, userId, isPlayer]);

  const isSelected = useCallback(
    (opt: string) => myAnswer?.answerGiven === opt,
    [myAnswer]
  );

  const onSelectOption = useCallback(
    (opt: string) => {
      if (!optionsDisabled && userId) {
        sendEvent({
          type: "selectOption",
          playerId: userId,
          answerGiven: opt,
        });
      }
    },
    [optionsDisabled, userId, sendEvent]
  );

  return {
    visible,
    options,
    isSelected,
    optionsDisabled,
    onSelectOption,
  };
}
