import { MACHINE } from "./machine";

// ── Shared Enums / Literal Types ────────────────────

/** Stored user type (admin is converted to player on the server). */
export type UserKind = "screen" | "player";

/** Answer evaluation result. */
export type Evaluation = "correct" | "wrong";

/** User type at connection time (admin is a variant of player). */
export type ConnectionUserType = UserKind | "admin";

// ── Core Types ──────────────────────────────────────

export interface Game {
  roomId: string;
  users: User[];
  rounds: Round[];
  currentRound: number | null;
  config: Config;
  /** Single unified state - derived from the state machine. */
  state: State;
  revealIndex: number;
  revealWords: string[];
  revealPaused: boolean;
  /** True once we've entered OptionsReveal this round; options stay visible until round ends. */
  optionsRevealedThisRound: boolean;
}

export interface Config {
  correctBuzzPoints: number;
  wrongBuzzPoints: number;
  correctOptionPoints: number;
  wrongOptionPoints: number;
  /** Category reveal display duration in milliseconds before auto-advancing. */
  categoryTimeout: number;
  /** Delay before showing options after question (ms). */
  beforeOptionsTimeout: number;
  /** Options reveal: time to select before auto-advance (ms). */
  optionsTimeout: number;
  /** Selected options reveal display duration (ms). */
  selectedOptionsTimeout: number;
  /** Correct option reveal display duration (ms). */
  correctOptionTimeout: number;
}

export interface User {
  id: string;
  type: UserKind;
  isAdmin: boolean;
  name: string;
}

export interface Round {
  question: Question;
  answers: Answer[];
}

export interface Question {
  id: string;
  category: string;
  text: string;
  answer: string;
  options: string[];
  date_created: string;
  /** Duration in milliseconds for TTS to speak the full question text. */
  ttsDuration: number;
}

export interface Answer {
  questionId: string;
  playerId: string;
  answerGiven: string | undefined;
  evaluation: Evaluation | undefined;
  pointsGiven: number;
  buzzed: boolean;
}

// ── Derived Types ───────────────────────────────────

/** All possible states - derived from machine keys. */
export type State = keyof typeof MACHINE;

/**
 * Extracts the payload type from a handler function.
 * Expects handler signature: (game: Game, payload: P) => void
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ExtractPayload<T> = T extends (g: any, p: infer P) => any ? P : Record<string, never>;

/**
 * Iterates over all states and all events to build a union of all possible event objects.
 * Format: { type: "eventName" } & Payload
 */
export type GameEvent = {
  [S in keyof typeof MACHINE]: {
    [E in Exclude<keyof typeof MACHINE[S], "_tags">]: { type: E } & ExtractPayload<(typeof MACHINE)[S][E]>
  }[Exclude<keyof typeof MACHINE[S], "_tags">]
}[keyof typeof MACHINE];

/**
 * EventPayloads map for external usage.
 * Derived by extracting the payload for each event type found in GameEvent.
 */
export type EventPayloads = {
  [E in GameEvent["type"]]: Extract<GameEvent, { type: E }> extends { type: E } & infer P ? P : Record<string, never>;
};

export type HandlerEntry = (game: Game, payload: unknown) => void;
export type EventType = GameEvent["type"];

// ── Protocol Types ───────────────────────────────────

/** Message sent from client to server. */
export interface ClientMessage {
  type: "event";
  event: GameEvent;
}

/** Message sent from server to client. */
export type ServerMessage =
  | { type: "welcome"; userId: string }
  | { type: "sync"; game: Game }
  | { type: "error"; message: string };
