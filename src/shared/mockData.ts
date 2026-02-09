import type { Round, Config, Game } from "./types";

const sampleRounds: Round[] = [
  {
    question: {
      id: "q1",
      category: "Geography",
      text: "What is the capital of France?",
      answer: "Paris",
      options: ["London", "Paris", "Berlin", "Madrid"],
      date_created: "2026-01-01",
      ttsDuration: 4400,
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
      ttsDuration: 6000,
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
      ttsDuration: 4800,
    },
    answers: [],
  },
];

const defaultConfig: Config = {
  correctBuzzPoints: 3,
  wrongBuzzPoints: -2,
  correctOptionPoints: 1,
  wrongOptionPoints: 0,
  categoryTimeout: 2000,
  beforeOptionsTimeout: 2000,
  optionsTimeout: 15000,
  selectedOptionsTimeout: 3000,
  correctOptionTimeout: 3000,
};

export const initialGame: Game = {
  roomId: "",
  users: [],
  rounds: sampleRounds,
  currentRound: null,
  config: defaultConfig,
  state: "Lobby",
  revealIndex: -1,
  revealWords: [],
  revealPaused: false,
  optionsRevealedThisRound: false,
};
