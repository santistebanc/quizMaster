import { useMemo, useCallback } from "react";
import { useGame } from "../GameContext";
import { getCurrentBuzzer, getRoundAnswers } from "../shared";

function getPlaceLabel(place: number): string {
  if (place === 1) return "1st";
  if (place === 2) return "2nd";
  if (place === 3) return "3rd";
  if (place >= 4) return `${place}th`;
  return "";
}

export interface UseBuzzerButtonResult {
  visible: boolean;
  alreadyBuzzed: boolean;
  placeLabel: string;
  onBuzz: () => void;
}

export function useBuzzerButton(): UseBuzzerButtonResult {
  const { isPlayer, userId, game, sendEvent } = useGame();

  const { visible, alreadyBuzzed, placeLabel } = useMemo(() => {
    if (!isPlayer || !game || !userId) {
      return { visible: false, alreadyBuzzed: false, placeLabel: "" };
    }

    const currentBuzzer = getCurrentBuzzer(game);
    if (currentBuzzer?.playerId === userId) {
      return { visible: false, alreadyBuzzed: false, placeLabel: "" };
    }

    const roundAnswers = getRoundAnswers(game);
    const myBuzzAnswer = roundAnswers.find((a) => a.playerId === userId && a.buzzed);
    if (
      myBuzzAnswer &&
      (myBuzzAnswer.answerGiven != null || myBuzzAnswer.evaluation !== undefined)
    ) {
      return { visible: false, alreadyBuzzed: false, placeLabel: "" };
    }

    const buzzerOrder = roundAnswers.filter((a) => a.buzzed);
    const myIndex = buzzerOrder.findIndex((a) => a.playerId === userId);
    const alreadyBuzzed = myIndex >= 0;
    const place = alreadyBuzzed ? myIndex + 1 : 0;

    return {
      visible: true,
      alreadyBuzzed,
      placeLabel: getPlaceLabel(place),
    };
  }, [isPlayer, userId, game]);

  const onBuzz = useCallback(() => {
    if (!alreadyBuzzed && userId) {
      sendEvent({ type: "playerBuzz", playerId: userId });
    }
  }, [alreadyBuzzed, userId, sendEvent]);

  return {
    visible,
    alreadyBuzzed,
    placeLabel,
    onBuzz,
  };
}
