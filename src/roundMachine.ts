import { setup, assign, sendTo } from "xstate";
import type { Question, Player, RoundAnswer } from "./types";
import { questionRevealMachine } from "./questionRevealMachine";

export const roundMachine = setup({
  types: {
    context: {} as {
      question: Question;
      answers: RoundAnswer[];
      players: Player[];
      currentBuzzerPlayerIndex: number;
    },
    input: {} as {
      question: Question;
      players?: Player[];
    },
    events: {} as
      | { type: "wordTimeout" }
      | { type: "questionTimeout" }
      | { type: "introTimeout" }
      | { type: "categoryTimeout" }
      | { type: "answerSubmit"; answerGiven: string }
      | { type: "buzzTimeout" }
      | { type: "nextBuzzer" }
      | { type: "skipEvaluation" }
      | { type: "playerBuzz"; playerId: string }
      | { type: "selectOption"; playerId: string; answerGiven: string }
      | { type: "optionsTimeout" }
      | { type: "selectedOptionsTimeout" }
      | { type: "correctOptionTimeout" }
      | { type: "evaluateCorrect" }
      | { type: "evaluateWrong" }
      | { type: "finishRound" }
  },
  actors: {
    questionReveal: questionRevealMachine,
  },
  actions: {
    addAnswerOnBuzz: assign({
      answers: ({ context, event }) => {
        if (event.type !== "playerBuzz") return context.answers;
        if (context.answers.some((a) => a.playerId === event.playerId))
          return context.answers;
        return [
          ...context.answers,
          {
            playerId: event.playerId,
            answerGiven: undefined,
            buzzed: true,
            status: "unknown" as const,
          },
        ];
      },
    }),
    advanceBuzzer: assign({
      currentBuzzerPlayerIndex: ({ context }) =>
        context.currentBuzzerPlayerIndex + 1,
    }),
    setAnswerGiven: assign({
      answers: ({ context, event }) => {
        if (event.type !== "answerSubmit") return context.answers;
        const idx = context.currentBuzzerPlayerIndex;
        if (idx < 0 || idx >= context.answers.length) return context.answers;
        return context.answers.map((a, i) =>
          i === idx ? { ...a, answerGiven: event.answerGiven } : a
        );
      },
    }),
    setAnswerCorrect: assign({
      answers: ({ context }) => {
        const idx = context.currentBuzzerPlayerIndex;
        if (idx < 0 || idx >= context.answers.length) return context.answers;
        return context.answers.map((a, i) =>
          i === idx ? { ...a, status: "correct" as const } : a
        );
      },
    }),
    setAnswerWrong: assign({
      answers: ({ context }) => {
        const idx = context.currentBuzzerPlayerIndex;
        if (idx < 0 || idx >= context.answers.length) return context.answers;
        return context.answers.map((a, i) =>
          i === idx ? { ...a, status: "wrong" as const } : a
        );
      },
    }),
    forwardWordTimeout: sendTo("questionReveal", {
      type: "wordTimeout" as const,
    }),
    forwardRunQuestioning: sendTo("questionReveal", {
      type: "runQuestioning" as const,
    }),
    forwardPauseQuestioning: sendTo("questionReveal", {
      type: "pauseQuestioning" as const,
    }),
    addOptionAnswer: assign({
      answers: ({ context, event }) => {
        if (event.type !== "selectOption") return context.answers;
        const correct =
          context.question.answer === event.answerGiven ? "correct" : "wrong";
        const entry = {
          playerId: event.playerId,
          answerGiven: event.answerGiven,
          buzzed: false,
          status: correct as "correct" | "wrong",
        };
        const existing = context.answers.findIndex(
          (a) => a.playerId === event.playerId
        );
        if (existing >= 0) {
          return context.answers.map((a, i) =>
            i === existing ? { ...a, answerGiven: event.answerGiven, status: entry.status } : a
          );
        }
        return [...context.answers, entry];
      },
    }),
  },
  guards: {
    thereAreMoreBuzzers: ({ context }) => {
      return (
        context.currentBuzzerPlayerIndex + 1 < context.answers.length
      );
    },
    allPlayersSelectedOptions: ({ context: _context }) => {
      return true;
    },
    allPlayersHaveBuzzed: ({ context, event }) => {
      if (event.type !== "playerBuzz") return false;
      const alreadyIn = context.answers.some((a) => a.playerId === event.playerId);
      const countAfter = alreadyIn
        ? context.answers.length
        : context.answers.length + 1;
      return countAfter >= context.players.length;
    },
    allPlayersInBuzzerList: ({ context }) => {
      return context.players.every((p) =>
        context.answers.some((a) => a.playerId === p.id)
      );
    },
  },
}).createMachine({
  id: "RoundMachine",
  initial: "IntroScreen",
  context: ({ input }) => ({
    question: input.question,
    answers: [],
    players: input?.players ?? [],
    currentBuzzerPlayerIndex: 0,
  }),
  states: {
    IntroScreen: {
      on: {
        introTimeout: {
          target: "CategoryReveal",
        },
      },
    },
    CategoryReveal: {
      on: {
        categoryTimeout: {
          target: "QuestionPhase",
        },
      },
    },
    QuestionPhase: {
      invoke: {
        src: "questionReveal",
        id: "questionReveal",
        input: ({ context }) => ({
          questionText: context.question.text,
        }),
      },
      initial: "Listening",
      on: {
        wordTimeout: {
          actions: "forwardWordTimeout",
        },
        "xstate.done.actor.questionReveal": {
          target: "OptionsReveal",
        },
      },
      states: {
        Listening: {
          on: {
            playerBuzz: [
              {
                target: "BuzzWindow",
                actions: ["addAnswerOnBuzz", "forwardPauseQuestioning"],
              },
            ],
          },
        },
        BuzzWindow: {
          on: {
            buzzTimeout: {
              target: "GivingAnswer",
            },
            playerBuzz: [
              {
                target: "BuzzWindow",
                actions: "addAnswerOnBuzz",
              },
            ],
          },
        },
        GivingAnswer: {
          on: {
            answerSubmit: {
              target: "AnswerEvaluation",
              actions: "setAnswerGiven",
            },
          },
        },
        AnswerEvaluation: {
          on: {
            evaluateCorrect: {
              target: "AnswerCorrect",
              actions: "setAnswerCorrect",
            },
            evaluateWrong: {
              target: "AnswerWrong",
              actions: "setAnswerWrong",
            },
            skipEvaluation: [
              {
                target: "GivingAnswer",
                guard: "thereAreMoreBuzzers",
                actions: "advanceBuzzer",
              },
              {
                target: "#RoundMachine.AnswerReveal",
                guard: "allPlayersInBuzzerList",
                actions: "advanceBuzzer",
              },
              {
                target: "Listening",
                actions: ["advanceBuzzer", "forwardRunQuestioning"],
              },
            ],
          },
        },
        AnswerCorrect: {
          on: {
            finishRound: {
              target: "#RoundMachine.FinishedRound",
            },
          },
        },
        AnswerWrong: {
          on: {
            nextBuzzer: [
              {
                target: "GivingAnswer",
                guard: "thereAreMoreBuzzers",
                actions: "advanceBuzzer",
              },
              {
                target: "#RoundMachine.AnswerReveal",
                guard: "allPlayersInBuzzerList",
                actions: "advanceBuzzer",
              },
              {
                target: "Listening",
                actions: ["advanceBuzzer", "forwardRunQuestioning"],
              },
            ],
          },
        },
      },
    },
    OptionsReveal: {
      on: {
        selectOption: {
          target: "OptionsReveal",
          actions: "addOptionAnswer",
        },
        optionsTimeout: {
          target: "SelectedOptionsReveal",
        },
      },
    },
    SelectedOptionsReveal: {
      on: {
        selectedOptionsTimeout: {
          target: "CorrectOptionReveal",
        },
      },
    },
    AnswerReveal: {},
    CorrectOptionReveal: {
      on: {
        correctOptionTimeout: {
          target: "FinishedRound",
        },
      },
    },
    FinishedRound: {
      type: "final",
    },
  },
});
