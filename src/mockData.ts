import type { User, Round, Config, Game } from "./types";

// ── Users ───────────────────────────────────────────

const sampleUsers: User[] = [
  { id: "u1", type: "player", isAdmin: true, name: "Alice" },
  { id: "u2", type: "player", isAdmin: false, name: "Bob" },
  { id: "u3", type: "player", isAdmin: false, name: "Charlie" },
  { id: "u4", type: "screen", isAdmin: false, name: "Main Screen" },
];

// ── Rounds ──────────────────────────────────────────

const sampleRounds: Round[] = [
  {
    question: {
      id: "q1",
      category: "Geography",
      text: "What is the capital of France?",
      answer: "Paris",
      options: ["London", "Paris", "Berlin", "Madrid"],
      date_created: "2026-01-01",
    },
    answers: [],
  },
  {
    question: {
      id: "q2",
      category: "Science",
      text: "Which planet is known as the Red Planet?",
      answer: "Mars",
      options: ["Venus", "Mars", "Jupiter", "Saturn"],
      date_created: "2026-01-02",
    },
    answers: [],
  },
  {
    question: {
      id: "q3",
      category: "Art",
      text: "Who painted the Mona Lisa?",
      answer: "Leonardo da Vinci",
      options: ["Michelangelo", "Leonardo da Vinci", "Raphael", "Donatello"],
      date_created: "2026-01-03",
    },
    answers: [],
  },
];

// ── Config ──────────────────────────────────────────

const defaultConfig: Config = {
  correctBuzzPoints: 3,
  wrongBuzzPoints: -2,
  correctOptionPoints: 1,
  wrongOptionPoints: 0,
};

// ── Initial Game ────────────────────────────────────

export const initialGame: Game = {
  roomId: "room-001",
  users: sampleUsers,
  rounds: sampleRounds,
  currentRound: null,
  config: defaultConfig,
};
