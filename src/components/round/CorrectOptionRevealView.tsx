import { useCorrectOptionRevealView } from "../../hooks/useCorrectOptionRevealView";

export function CorrectOptionRevealView() {
  const { visible, optionRows, getPlayerName } =
    useCorrectOptionRevealView();
  if (!visible) return null;

  return (
    <div className="round-screen options-screen correct-reveal-screen">
      <div className="options-list">
        {optionRows.map(({ option, isCorrect, isMyWrongChoice, playersWhoChose }) => (
          <div
            key={option}
            className={`option-block option-result option-result-with-players ${
              isCorrect ? "option-correct" : "option-wrong"
            } ${isMyWrongChoice ? "option-wrong-my-choice" : ""}`}
          >
            <span className="option-result-row">
              <span className="option-text">{option}</span>
            </span>
            {playersWhoChose.length > 0 && (
              <div className="option-players-overlay">
                {playersWhoChose.map((a) => (
                  <span key={a.playerId} className="option-player-name">
                    {getPlayerName(a.playerId)}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
