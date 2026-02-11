import { useState, useCallback } from "react";
import { useGame } from "../GameContext";
import { getCurrentBuzzer } from "../shared";

export interface UseAnswerInputResult {
  visible: boolean;
  text: string;
  setText: (value: string) => void;
  handleSubmit: () => void;
}

export function useAnswerInput(): UseAnswerInputResult {
  const { userId, game, sendEvent } = useGame();
  const [text, setText] = useState("");

  const currentBuzzer = game ? getCurrentBuzzer(game) : null;
  const isCurrentBuzzer = Boolean(userId && currentBuzzer?.playerId === userId);
  const visible = Boolean(game && userId && isCurrentBuzzer);

  const handleSubmit = useCallback(() => {
    if (!text.trim() || !userId) return;
    sendEvent({ type: "answerSubmit", playerId: userId, answerGiven: text.trim() });
    setText("");
  }, [text, userId, sendEvent]);

  return {
    visible,
    text,
    setText,
    handleSubmit,
  };
}
