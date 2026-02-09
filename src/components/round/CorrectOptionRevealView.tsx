import { useCurrentGame } from "../../hooks/useCurrentGame";
import type { Answer } from "../../shared";

export function CorrectOptionRevealView() {
  const currentGame = useCurrentGame();
  if (!currentGame?.question) return null;

  const { question, selectedOptions, players } = currentGame;

  return (
    <div className="round-screen options-screen correct-reveal-screen">
      <div className="options-list">
        {question.options.map((opt: string) => {
          const isCorrect = opt === question.answer;
          const playersWhoChose = selectedOptions.filter(
            (a) => a.answerGiven === opt
          );
          return (
            <div
              key={opt}
              className={`option-block option-result ${
                isCorrect ? "option-correct" : "option-wrong"
              }`}
            >
              <span className="option-text">{opt}</span>
              {playersWhoChose.length > 0 && (
                <div className="option-players">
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
