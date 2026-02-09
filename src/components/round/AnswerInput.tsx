import { useState } from "react";
import { useGame } from "../../GameContext";
import { getCurrentBuzzer } from "../../shared";

export function AnswerInput() {
  const { userId, game, sendEvent } = useGame();
  const [text, setText] = useState("");
  if (!game || !userId) return null;

  const currentBuzzer = getCurrentBuzzer(game);
  if (currentBuzzer?.playerId !== userId) return null;

  const handleSubmit = () => {
    if (!text.trim()) return;
    sendEvent({ type: "answerSubmit", playerId: userId, answerGiven: text.trim() });
    setText("");
  };

  return (
    <div className="answer-input-container">
      <div className="answer-input-row">
        <input
          className="answer-input"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
          }}
          placeholder="Type your answer..."
          autoFocus
        />
        <button className="btn btn-primary" onClick={handleSubmit}>
          Submit
        </button>
      </div>
    </div>
  );
}
