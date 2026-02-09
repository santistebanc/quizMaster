import type { ComponentType } from "react";
import { useCurrentGame } from "../../hooks/useCurrentGame";
import "./Round.css";
import type { State } from "../../shared";
import { STATE } from "../../shared";
import { QuestionCard } from "./QuestionCard";
import { CategoryRevealView } from "./CategoryRevealView";
import { QuestioningView } from "./question-phase/QuestioningView";
import { GivingAnswerView } from "./question-phase/GivingAnswerView";
import { AnswerEvaluationView } from "./question-phase/AnswerEvaluationView";
import { AnswerCorrectView } from "./question-phase/AnswerCorrectView";
import { AnswerWrongView } from "./question-phase/AnswerWrongView";
import { QuestioningCompleteView } from "./QuestioningCompleteView";
import { OptionsRevealView } from "./OptionsRevealView";
import { CorrectOptionRevealView } from "./CorrectOptionRevealView";
import { AnswerRevealView } from "./AnswerRevealView";

// States after options first appear: keep options on screen for all of these.
const OPTIONS_VISIBLE_STATES: State[] = [
  STATE.OptionsReveal,
  STATE.CorrectOptionReveal,
  STATE.Scoring,
];

// One state → one component. Adding a new state is a single line.
// OptionsReveal & CorrectOptionReveal are rendered via PersistentOptions below.
// Scoring state: no dedicated view — round board already shows results.
const STATE_COMPONENTS: Partial<Record<State, ComponentType>> = {
  [STATE.CategoryReveal]: CategoryRevealView,
  [STATE.Questioning]: QuestioningView,
  [STATE.GivingAnswer]: GivingAnswerView,
  [STATE.AnswerEvaluation]: AnswerEvaluationView,
  [STATE.AnswerCorrect]: AnswerCorrectView,
  [STATE.AnswerWrong]: AnswerWrongView,
  [STATE.QuestioningComplete]: QuestioningCompleteView,
  [STATE.AnswerReveal]: AnswerRevealView,
};

/** Options stay on screen from OptionsReveal through CorrectOptionReveal and Scoring. */
function PersistentOptions() {
  const currentGame = useCurrentGame();
  if (!currentGame?.inRound) return null;
  const { state } = currentGame;
  if (state === STATE.OptionsReveal) return <OptionsRevealView />;
  if (state === STATE.CorrectOptionReveal || state === STATE.Scoring)
    return <CorrectOptionRevealView />;
  return null;
}

export function RoundView() {
  const currentGame = useCurrentGame();
  if (!currentGame?.inRound) return null;

  const { state, questionVisible, optionsRevealedThisRound } = currentGame;
  const optionsVisible =
    optionsRevealedThisRound && OPTIONS_VISIBLE_STATES.includes(state);
  const StateComponent = STATE_COMPONENTS[state] ?? null;

  return (
    <>
      {questionVisible && <QuestionCard />}
      {optionsVisible && (
        <div className="round-screen question-screen options-persistent">
          <PersistentOptions />
        </div>
      )}
      {!optionsVisible && StateComponent ? (
        <div className="round-screen question-screen">
          <StateComponent />
        </div>
      ) : !optionsVisible && state === STATE.Scoring && !optionsRevealedThisRound ? (
        <div className="round-screen question-screen">
          <AnswerRevealView />
        </div>
      ) : null}
    </>
  );
}
