export interface Question {
  id: string;
  text: string;
  answer: string;
  options: string[];
  date_created: string;
  category: string;
}

export interface Player {
  id: string;
  points: number;
  name: string;
}

export interface Answer {
  questionId: string;
  playerId: string;
  answerGiven: string;
  status: "correct" | "wrong";
  date_created: string;
}

/** Per-player answer slot during a round (buzzed, unknown, correct, wrong). */
export interface RoundAnswer {
  playerId: string;
  answerGiven: string | undefined;
  buzzed: boolean;
  status: "unknown" | "correct" | "wrong";
}
