import type { ComponentType } from "react";
import { useCurrentGame } from "../../../hooks/useCurrentGame";
import type { QuestionSubState } from "../../../shared/states";
import { QuestioningView } from "./QuestioningView";
import { GivingAnswerView } from "./GivingAnswerView";
import { AnswerEvaluationView } from "./AnswerEvaluationView";
import { AnswerCorrectView } from "./AnswerCorrectView";
import { AnswerWrongView } from "./AnswerWrongView";

const SUB_STATE_COMPONENTS: Record<QuestionSubState, ComponentType> = {
  Questioning: QuestioningView,
  GivingAnswer: GivingAnswerView,
  AnswerEvaluation: AnswerEvaluationView,
  AnswerCorrect: AnswerCorrectView,
  AnswerWrong: AnswerWrongView,
};

export function QuestionPhaseView() {
  const data = useCurrentGame();
  if (!data?.questionSubState) return null;

  const SubComponent = SUB_STATE_COMPONENTS[data.questionSubState];
  if (!SubComponent) return null;

  return (
    <div className="round-screen question-screen">
      <SubComponent />
    </div>
  );
}
