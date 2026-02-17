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
  /** Index of the current round (0-based). null = game not started. Increments when starting a round from Lobby. */
  currentRound: number | null;
  config: Config;
  /** Single unified state - derived from the state machine. */
  state: State;
  revealIndex: number;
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
}

export interface User {
  id: string;
  type: UserKind;
  isAdmin: boolean;
  name: string;
  /** Connection IDs for this user (e.g. multiple tabs). Not stored in server game state; injected from connection tracker when building sync payload. Empty/absent = disconnected. */
  connectionIds?: string[];
  /** All answers from this user across rounds. */
  answers: Answer[];
  /** Manual score adjustment. Total points = sum(derived answer points) + extraPoints. */
  extraPoints: number;
}

export interface Round {
  question: Question;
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
  answerGiven: string | undefined;
  evaluation: Evaluation | undefined;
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

// ── View / UI state types (derived from Game via gameLogic) ───────────────────

/** One row of scoreboard data for a player. */
export interface ScoreboardRowData {
  player: User;
  answer: Answer | undefined;
  /** Derived points for this row's answer (when answer is defined). */
  answerPoints: number;
  buzzPlace: number | undefined;
  isCurrent: boolean;
  isGivingAnswer: boolean;
  scoringDone: boolean;
  question: Question | null;
  totalPoints: number;
  /** True when in OptionsReveal and this player has selected an option (for showing icon in waiting row). */
  hasSelectedOption?: boolean;
  /** True when this player has left but has answers in the game (show disconnected state). */
  disconnected?: boolean;
}

export interface ScoreBreakdownItem {
  label: string;
  answerGiven?: string;
  evaluation?: Evaluation;
  points: number;
  isAdjustment?: boolean;
}

export interface PlayerScoreBreakdown {
  player: User;
  items: ScoreBreakdownItem[];
  totalPoints: number;
  /** True when this player has left but has answers in the game (show disconnected state). */
  disconnected?: boolean;
}

/** Round view phase for persistent options display. */
export type PersistentOptionsView = "options" | "correct" | null;

/** Derived state for the round view (in-round UI). */
export interface RoundViewState {
  inRound: boolean;
  state: State | null;
  questionVisible: boolean;
  optionsVisible: boolean;
  showPersistentOptions: boolean;
  persistentView: PersistentOptionsView;
}

/** Derived state for the buzzer button. */
export interface BuzzerButtonState {
  visible: boolean;
  alreadyBuzzed: boolean;
  placeLabel: string;
}

/** Derived state for the lobby. */
export interface LobbyState {
  players: User[];
  screens: User[];
  canStart: boolean;
}

/** Derived state for the game header (round label). */
export interface RoundLabelState {
  current: number;
  total: number;
}

/** Full derived game data for hooks (getPoints is a function). */
export interface CurrentGameData {
  game: Game;
  players: User[];
  question: Question | null;
  roundAnswers: (Answer & { playerId: string })[];
  currentBuzzer: (Answer & { playerId: string }) | null;
  selectedOptions: (Answer & { playerId: string })[];
  state: State;
  revealIndex: number;
  revealWords: string[];
  inRound: boolean;
  optionsRevealedThisRound: boolean;
  scoringDone: boolean;
  questionVisible: boolean;
  questionPhase: boolean;
  getPoints: (playerId: string) => number;
}
