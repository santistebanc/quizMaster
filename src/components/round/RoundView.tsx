import type { ComponentType } from "react";
import { useCurrentGame } from "../../hooks/useCurrentGame";
import type { RoundState } from "../../shared/states";
import { ROUND_STATE } from "../../shared/states";
import { QuestionCard } from "./QuestionCard";
import { IntroScreen } from "./IntroScreen";
import { CategoryReveal } from "./CategoryReveal";
import { QuestionPhaseView } from "./question-phase/QuestionPhaseView";
import { OptionsRevealView } from "./OptionsRevealView";
import { SelectedOptionsRevealView } from "./SelectedOptionsRevealView";
import { CorrectOptionRevealView } from "./CorrectOptionRevealView";
import { AnswerRevealView } from "./AnswerRevealView";
import { ScoringView } from "./ScoringView";
import { FinishedRoundView } from "./FinishedRoundView";

// One state → one component. Adding a new state is a single line.
const ROUND_COMPONENTS: Partial<Record<RoundState, ComponentType>> = {
  [ROUND_STATE.IntroScreen]: IntroScreen,
  [ROUND_STATE.CategoryReveal]: CategoryReveal,
  [ROUND_STATE.OptionsReveal]: OptionsRevealView,
  [ROUND_STATE.SelectedOptionsReveal]: SelectedOptionsRevealView,
  [ROUND_STATE.CorrectOptionReveal]: CorrectOptionRevealView,
  [ROUND_STATE.AnswerReveal]: AnswerRevealView,
  [ROUND_STATE.Scoring]: ScoringView,
  [ROUND_STATE.FinishedRound]: FinishedRoundView,
};

export function RoundView() {
  const data = useCurrentGame();
  if (!data?.roundState) return null;

  const { roundState, questionVisible } = data;

  // QuestionPhase sub-states share one parent component
  const StateComponent = roundState.startsWith("QuestionPhase.")
    ? QuestionPhaseView
    : ROUND_COMPONENTS[roundState] ?? null;

  return (
    <>
      {questionVisible && <QuestionCard />}
      {StateComponent ? (
        <StateComponent />
      ) : (
        <div className="round-screen">
          <p className="round-subtext">State: {roundState}</p>
        </div>
      )}
    </>
  );
}
