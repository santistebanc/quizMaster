import type { Round, Config, Game } from "./types";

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
  roomId: "",
  users: [],
  rounds: sampleRounds,
  currentRound: null,
  config: defaultConfig,
  // State
  gameState: "Lobby",
  roundState: null,
  revealIndex: -1,
  revealWords: [],
  revealPaused: false,
};
