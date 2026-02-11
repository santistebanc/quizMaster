import type { ComponentType } from "react";
import { useRoundView } from "../../hooks/useRoundView";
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

function PersistentOptions({ view }: { view: "options" | "correct" }) {
  if (view === "options") return <OptionsRevealView />;
  return <CorrectOptionRevealView />;
}

export function RoundView() {
  const {
    inRound,
    state,
    questionVisible,
    showPersistentOptions,
    persistentView,
  } = useRoundView();

  if (!inRound || !state) return null;

  const StateComponent = STATE_COMPONENTS[state] ?? null;

  return (
    <>
      {questionVisible && <QuestionCard />}
      {showPersistentOptions && persistentView && (
        <div className="round-screen question-screen options-persistent">
          <PersistentOptions view={persistentView} />
        </div>
      )}
      {!showPersistentOptions && StateComponent ? (
        <div className="round-screen question-screen">
          <StateComponent />
        </div>
      ) : null}
    </>
  );
}
