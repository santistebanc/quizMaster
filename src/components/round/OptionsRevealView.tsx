import { useGame } from "../../GameContext";
import { useCurrentGame } from "../../hooks/useCurrentGame";

export function OptionsRevealView() {
  const { userId, isPlayer, sendEvent } = useGame();
  const currentGame = useCurrentGame();
  if (!currentGame?.question) return null;

  const { question, roundAnswers } = currentGame;
  const myAnswer = roundAnswers.find((a) => a.playerId === userId);
  const hasAnsweredViaBuzzer = roundAnswers.some(
    (a) => a.playerId === userId && a.buzzed && a.answerGiven != null && a.answerGiven !== ""
  );
  const optionsDisabled = !isPlayer || hasAnsweredViaBuzzer;

  return (
    <div className="round-screen options-screen">
      <div className="options-list">
        {question.options.map((opt: string) => {
          const isSelected = myAnswer?.answerGiven === opt;
          return (
            <button
              key={opt}
              className={`option-block ${isSelected ? "option-selected" : ""} ${
                optionsDisabled ? "option-disabled" : ""
              }`}
              disabled={optionsDisabled}
              onClick={() => {
                if (!optionsDisabled && userId) {
                  sendEvent({
                    type: "selectOption",
                    playerId: userId,
                    answerGiven: opt,
                  });
                }
              }}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
