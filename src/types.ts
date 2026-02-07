// ── Core Types ──────────────────────────────────────

export interface Game {
  roomId: string;
  users: User[];
  rounds: Round[];
  currentRound: number | null;
  config: Config;
}

export interface Config {
  correctBuzzPoints: number;
  wrongBuzzPoints: number;
  correctOptionPoints: number;
  wrongOptionPoints: number;
}

export interface User {
  id: string;
  type: "screen" | "player";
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
}

export interface Answer {
  questionId: string;
  playerId: string;
  answerGiven: string | undefined;
  evaluation: undefined | "correct" | "wrong";
  pointsGiven: number;
  buzzed: boolean;
}
