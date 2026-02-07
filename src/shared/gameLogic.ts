import type { Game, Round, Answer, User, Question } from "./types";

// ── Current Round Helper ────────────────────────────

export function getCurrentRound(g: Game): Round | null {
  if (g.currentRound == null) return null;
  return g.rounds[g.currentRound] ?? null;
}

// ── Derived Getters (pure functions) ────────────────

export function getPlayers(g: Game): User[] {
  return g.users.filter((u) => u.type === "player");
}

export function getCurrentQuestion(g: Game): Question | null {
  return getCurrentRound(g)?.question ?? null;
}

export function getRoundAnswers(g: Game): Answer[] {
  return getCurrentRound(g)?.answers ?? [];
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
  return getRoundAnswers(g).filter((a) => a.buzzed);
}

export function getCurrentBuzzer(g: Game): Answer | null {
  return (
    getRoundAnswers(g).find((a) => a.buzzed && a.evaluation === undefined) ??
    null
  );
}

export function getSelectedOptions(g: Game): Answer[] {
  return getRoundAnswers(g).filter(
    (a) => !a.buzzed && a.evaluation !== undefined
  );
}

// ── Mutations (all take game as first arg) ──────────

export function addBuzzAnswer(g: Game, playerId: string) {
  const round = getCurrentRound(g);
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

export function setAnswerGiven(g: Game, playerId: string, text: string) {
  const round = getCurrentRound(g);
  if (!round) return;
  round.answers = round.answers.map((a) =>
    a.playerId === playerId ? { ...a, answerGiven: text } : a
  );
}

export function setEvaluation(
  g: Game,
  playerId: string,
  evaluation: "correct" | "wrong"
) {
  const round = getCurrentRound(g);
  if (!round) return;
  round.answers = round.answers.map((a) =>
    a.playerId === playerId ? { ...a, evaluation } : a
  );
}

export function addOptionAnswer(
  g: Game,
  playerId: string,
  answerGiven: string
) {
  const round = getCurrentRound(g);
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

export function givePoints(g: Game) {
  const round = getCurrentRound(g);
  if (!round) return;
  const {
    correctBuzzPoints,
    wrongBuzzPoints,
    correctOptionPoints,
    wrongOptionPoints,
  } = g.config;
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

export function resetAllAnswers(g: Game) {
  for (const round of g.rounds) {
    round.answers = [];
  }
}
