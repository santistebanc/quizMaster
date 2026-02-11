import { useAnswerInput } from "../../hooks/useAnswerInput";

export function AnswerInput() {
  const { visible, text, setText, handleSubmit } = useAnswerInput();
  if (!visible) return null;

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
