import type { Game, Answer, User, Question } from "./types";

// ── Injectable Game Reference ───────────────────────

let gameRef: Game = null!;

export function setGameRef(g: Game) {
  gameRef = g;
}

export function getGameRef(): Game {
  return gameRef;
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
  gameRef.currentRound = index;
}

export function addBuzzAnswer(playerId: string) {
  if (gameRef.currentRound == null) return;
  const round = gameRef.rounds[gameRef.currentRound];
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
}

export function setAnswerGiven(playerId: string, text: string) {
  if (gameRef.currentRound == null) return;
  const round = gameRef.rounds[gameRef.currentRound];
  if (!round) return;
  round.answers = round.answers.map((a) =>
    a.playerId === playerId ? { ...a, answerGiven: text } : a
  );
}

export function setEvaluation(
  playerId: string,
  evaluation: "correct" | "wrong"
) {
  if (gameRef.currentRound == null) return;
  const round = gameRef.rounds[gameRef.currentRound];
  if (!round) return;
  round.answers = round.answers.map((a) =>
    a.playerId === playerId ? { ...a, evaluation } : a
  );
}

export function addOptionAnswer(playerId: string, answerGiven: string) {
  if (gameRef.currentRound == null) return;
  const round = gameRef.rounds[gameRef.currentRound];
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
}

export function givePoints() {
  if (gameRef.currentRound == null) return;
  const round = gameRef.rounds[gameRef.currentRound];
  if (!round) return;
  const {
    correctBuzzPoints,
    wrongBuzzPoints,
    correctOptionPoints,
    wrongOptionPoints,
  } = gameRef.config;
  round.answers = round.answers.map((a) => {
    if (a.evaluation === undefined) return a;
    let points: number;
    if (a.buzzed) {
      points =
        a.evaluation === "correct" ? correctBuzzPoints : wrongBuzzPoints;
    } else {
      points =
        a.evaluation === "correct" ? correctOptionPoints : wrongOptionPoints;
    }
    return { ...a, pointsGiven: points };
  });
}

export function resetAllAnswers() {
  for (const round of gameRef.rounds) {
    round.answers = [];
  }
}
