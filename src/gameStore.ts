import { useSyncExternalStore } from "react";
import type { Game, Answer, User, Question } from "./types";
import { initialGame } from "./mockData";

// ── Store State ─────────────────────────────────────

let game: Game = structuredClone(initialGame);
let listeners: Set<() => void> = new Set();

function emitChange() {
  // Create a new reference so React detects the change
  game = { ...game };
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): Game {
  return game;
}

// ── React Hook ──────────────────────────────────────

export function useGameStore<T>(selector: (game: Game) => T): T {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot);
  return selector(snapshot);
}

/** Get the raw game object (for use outside React, e.g. in XState actions/guards) */
export function getGame(): Game {
  return game;
}

// ── Derived Getters (pure functions) ────────────────

export function getPlayers(g: Game): User[] {
  return g.users.filter((u) => u.type === "player");
}

export function getCurrentQuestion(g: Game): Question | null {
  if (g.currentRound == null) return null;
  const round = g.rounds[g.currentRound];
  return round?.question ?? null;
}

export function getRoundAnswers(g: Game): Answer[] {
  if (g.currentRound == null) return [];
  return g.rounds[g.currentRound]?.answers ?? [];
}

export function getPlayerPoints(g: Game, playerId: string): number {
  let total = 0;
  for (const round of g.rounds) {
    for (const answer of round.answers) {
      if (answer.playerId === playerId) {
        total += answer.pointsGiven;
      }
    }
  }
  return total;
}

export function getBuzzerPlayers(g: Game): Answer[] {
  const answers = getRoundAnswers(g);
  return answers.filter((a) => a.buzzed);
}

export function getCurrentBuzzer(g: Game): Answer | null {
  const answers = getRoundAnswers(g);
  return (
    answers.find((a) => a.buzzed && a.evaluation === undefined) ?? null
  );
}

export function getSelectedOptions(g: Game): Answer[] {
  const answers = getRoundAnswers(g);
  return answers.filter((a) => !a.buzzed && a.evaluation !== undefined);
}

// ── Mutations ───────────────────────────────────────

export function setCurrentRound(index: number | null) {
  game.currentRound = index;
  emitChange();
}

export function addBuzzAnswer(playerId: string) {
  if (game.currentRound == null) return;
  const round = game.rounds[game.currentRound];
  if (!round) return;
  if (round.answers.some((a) => a.playerId === playerId)) return;
  round.answers = [
    ...round.answers,
    {
      questionId: round.question.id,
      playerId,
      answerGiven: undefined,
      evaluation: undefined,
      pointsGiven: 0,
      buzzed: true,
    },
  ];
  emitChange();
}

export function setAnswerGiven(playerId: string, text: string) {
  if (game.currentRound == null) return;
  const round = game.rounds[game.currentRound];
  if (!round) return;
  round.answers = round.answers.map((a) =>
    a.playerId === playerId ? { ...a, answerGiven: text } : a
  );
  emitChange();
}

export function setEvaluation(
  playerId: string,
  evaluation: "correct" | "wrong"
) {
  if (game.currentRound == null) return;
  const round = game.rounds[game.currentRound];
  if (!round) return;
  round.answers = round.answers.map((a) =>
    a.playerId === playerId ? { ...a, evaluation } : a
  );
  emitChange();
}

export function addOptionAnswer(playerId: string, answerGiven: string) {
  if (game.currentRound == null) return;
  const round = game.rounds[game.currentRound];
  if (!round) return;
  const correct = round.question.answer === answerGiven;
  const evaluation = correct ? ("correct" as const) : ("wrong" as const);

  const existing = round.answers.findIndex((a) => a.playerId === playerId);
  if (existing >= 0) {
    round.answers = round.answers.map((a, i) =>
      i === existing ? { ...a, answerGiven, evaluation } : a
    );
  } else {
    round.answers = [
      ...round.answers,
      {
        questionId: round.question.id,
        playerId,
        answerGiven,
        evaluation,
        pointsGiven: 0,
        buzzed: false,
      },
    ];
  }
  emitChange();
}

export function givePoints() {
  if (game.currentRound == null) return;
  const round = game.rounds[game.currentRound];
  if (!round) return;
  const { correctBuzzPoints, wrongBuzzPoints, correctOptionPoints, wrongOptionPoints } = game.config;
  round.answers = round.answers.map((a) => {
    if (a.evaluation === undefined) return a;
    let points: number;
    if (a.buzzed) {
      points = a.evaluation === "correct" ? correctBuzzPoints : wrongBuzzPoints;
    } else {
      points = a.evaluation === "correct" ? correctOptionPoints : wrongOptionPoints;
    }
    return { ...a, pointsGiven: points };
  });
  emitChange();
}

export function resetAllAnswers() {
  for (const round of game.rounds) {
    round.answers = [];
  }
  emitChange();
}
