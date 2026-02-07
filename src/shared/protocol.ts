import type { Game } from "./types";

// ── Client -> Server ────────────────────────────────

export type ClientMessage =
  | { type: "event"; event: GameEvent | RoundEvent };

export type GameEvent =
  | { type: "startGame" }
  | { type: "nextRound" }
  | { type: "resetGame" };

export type RoundEvent =
  | { type: "wordTimeout" }
  | { type: "introTimeout" }
  | { type: "categoryTimeout" }
  | { type: "answerSubmit"; answerGiven: string }
  | { type: "nextBuzzer" }
  | { type: "skipEvaluation" }
  | { type: "playerBuzz"; playerId: string }
  | { type: "selectOption"; playerId: string; answerGiven: string }
  | { type: "optionsTimeout" }
  | { type: "selectedOptionsTimeout" }
  | { type: "correctOptionTimeout" }
  | { type: "evaluateCorrect" }
  | { type: "evaluateWrong" }
  | { type: "goToScoring" }
  | { type: "finishRound" };

// ── Server -> Client ────────────────────────────────

export type ServerMessage =
  | { type: "welcome"; userId: string }
  | {
      type: "sync";
      game: Game;
      gameState: string;
      roundState: string | null;
      revealContext: {
        currentWordIndex: number;
        words: string[];
      } | null;
    }
  | { type: "error"; message: string };
