import { useMemo } from "react";
import { useCurrentGame } from "./useCurrentGame";
import type { State } from "../shared";
import { STATE } from "../shared";

const OPTIONS_VISIBLE_STATES: State[] = [
  STATE.OptionsReveal,
  STATE.CorrectOptionReveal,
];

export type PersistentOptionsView = "options" | "correct" | null;

export interface UseRoundViewResult {
  inRound: boolean;
  state: State | null;
  questionVisible: boolean;
  optionsVisible: boolean;
  showPersistentOptions: boolean;
  persistentView: PersistentOptionsView;
}

export function useRoundView(): UseRoundViewResult {
  const currentGame = useCurrentGame();

  return useMemo(() => {
    if (!currentGame?.inRound) {
      return {
        inRound: false,
        state: null,
        questionVisible: false,
        optionsVisible: false,
        showPersistentOptions: false,
        persistentView: null,
      };
    }

    const { state, questionVisible, optionsRevealedThisRound } = currentGame;
    const optionsVisible =
      optionsRevealedThisRound && OPTIONS_VISIBLE_STATES.includes(state);
    const persistentView: PersistentOptionsView =
      state === STATE.OptionsReveal
        ? "options"
        : state === STATE.CorrectOptionReveal
          ? "correct"
          : null;

    return {
      inRound: true,
      state,
      questionVisible,
      optionsVisible,
      showPersistentOptions: optionsVisible,
      persistentView,
    };
  }, [currentGame]);
}
