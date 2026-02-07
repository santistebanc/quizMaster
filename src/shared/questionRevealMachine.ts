import { setup, assign } from "xstate";

export const questionRevealMachine = setup({
  types: {
    context: {} as {
      currentWordIndex: number;
      words: string[];
    },
    input: {} as {
      questionText: string;
    },
    output: {} as {
      currentWordIndex: number;
    },
    events: {} as
      | { type: "runQuestioning" }
      | { type: "pauseQuestioning" }
      | { type: "wordTimeout" },
  },
  actions: {
    incrementWordIndex: assign({
      currentWordIndex: ({ context }) => context.currentWordIndex + 1,
    }),
    resetWordIndex: assign({
      currentWordIndex: -1,
    }),
  },
  guards: {
    thereAreMoreWords: ({ context }) => {
      return context.currentWordIndex + 1 < context.words.length;
    },
  },
}).createMachine({
  id: "QuestionReveal",
  initial: "Running",
  context: ({ input }) => ({
    currentWordIndex: -1,
    words: input.questionText.split(/\s+/),
  }),
  states: {
    Stopped: {
      on: {
        runQuestioning: {
          target: "Running",
          actions: "resetWordIndex",
        },
      },
    },
    Running: {
      on: {
        pauseQuestioning: {
          target: "Stopped",
        },
        wordTimeout: [
          {
            target: "Running",
            guard: "thereAreMoreWords",
            actions: "incrementWordIndex",
          },
          {
            target: "Finished",
          },
        ],
      },
    },
    Finished: {
      type: "final",
    },
  },
  output: ({ context }) => ({
    currentWordIndex: context.currentWordIndex,
  }),
});
