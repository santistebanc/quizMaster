import { useGame } from "../../GameContext";
import { useCurrentGame } from "../../hooks/useCurrentGame";
import type { Answer } from "../../shared";

export function CorrectOptionRevealView() {
  const { userId } = useGame();
  const currentGame = useCurrentGame();
  if (!currentGame?.question) return null;

  const { question, selectedOptions, players } = currentGame;
  const myOptionAnswer = userId
    ? selectedOptions.find((a) => a.playerId === userId)
    : undefined;
  const mySelectedOption = myOptionAnswer?.answerGiven;

  return (
    <div className="round-screen options-screen correct-reveal-screen">
      <div className="options-list">
        {question.options.map((opt: string) => {
          const isCorrect = opt === question.answer;
          const isMyWrongChoice =
            !isCorrect && userId != null && opt === mySelectedOption;
          const playersWhoChose = selectedOptions.filter(
            (a) => a.answerGiven === opt
          );
          return (
            <div
              key={opt}
              className={`option-block option-result option-result-with-players ${
                isCorrect ? "option-correct" : "option-wrong"
              } ${isMyWrongChoice ? "option-wrong-my-choice" : ""}`}
            >
              <span className="option-result-row">
                <span className="option-text">{opt}</span>
              </span>
              {playersWhoChose.length > 0 && (
                <div className="option-players-overlay">
                  {playersWhoChose.map((a: Answer) => {
                    const name =
                      players.find((p) => p.id === a.playerId)?.name ??
                      a.playerId;
                    return (
                      <span key={a.playerId} className="option-player-name">
                        {name}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
