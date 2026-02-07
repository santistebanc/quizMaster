import { setup, sendTo } from "xstate";
import { questionRevealMachine } from "./questionRevealMachine";
import {
  getGameRef,
  getPlayers,
  getCurrentQuestion,
  getRoundAnswers,
  getCurrentBuzzer,
  addBuzzAnswer,
  setAnswerGiven as storeSetAnswerGiven,
  setEvaluation,
  addOptionAnswer,
  givePoints,
} from "./gameLogic";

export const roundMachine = setup({
  types: {
    context: {} as Record<string, never>,
    events: {} as
      | { type: "wordTimeout" }
      | { type: "introTimeout" }
      | { type: "categoryTimeout" }
      | { type: "answerSubmit"; answerGiven: string }
      | { type: "nextBuzzer" }
      | { type: "skipEvaluation" }
      | { type: "playerBuzz"; playerId: string }
      | { type: "selectOption"; playerId: string; answerGiven: string }
      | { type: "optionsTimeout" }
      | { type: "selectedOptionsTimeout" }
      | { type: "correctOptionTimeout" }
      | { type: "evaluateCorrect" }
      | { type: "evaluateWrong" }
      | { type: "goToScoring" }
      | { type: "finishRound" },
  },
  actors: {
    questionReveal: questionRevealMachine,
  },
  actions: {
    addAnswerOnBuzz: ({ event }) => {
      if (event.type !== "playerBuzz") return;
      addBuzzAnswer(event.playerId);
    },
    setAnswerGiven: ({ event }) => {
      if (event.type !== "answerSubmit") return;
      const buzzer = getCurrentBuzzer(getGameRef());
      if (!buzzer) return;
      storeSetAnswerGiven(buzzer.playerId, event.answerGiven);
    },
    setAnswerCorrect: () => {
      const buzzer = getCurrentBuzzer(getGameRef());
      if (!buzzer) return;
      setEvaluation(buzzer.playerId, "correct");
    },
    setAnswerWrong: () => {
      const buzzer = getCurrentBuzzer(getGameRef());
      if (!buzzer) return;
      setEvaluation(buzzer.playerId, "wrong");
    },
    doAddOptionAnswer: ({ event }) => {
      if (event.type !== "selectOption") return;
      addOptionAnswer(event.playerId, event.answerGiven);
    },
    applyScoring: () => {
      givePoints();
    },
    forwardWordTimeout: sendTo("questionReveal", {
      type: "wordTimeout" as const,
    }),
    forwardRunQuestioning: sendTo("questionReveal", {
      type: "runQuestioning" as const,
    }),
    forwardPauseQuestioning: sendTo("questionReveal", {
      type: "pauseQuestioning" as const,
    }),
  },
  guards: {
    thereAreMoreBuzzers: () => {
      const g = getGameRef();
      return getCurrentBuzzer(g) !== null;
    },
    allPlayersHaveBuzzed: ({ event }) => {
      if (event.type !== "playerBuzz") return false;
      const g = getGameRef();
      const players = getPlayers(g);
      const answers = getRoundAnswers(g);
      const alreadyIn = answers.some((a) => a.playerId === event.playerId);
      const countAfter = alreadyIn ? answers.length : answers.length + 1;
      return countAfter >= players.length;
    },
    allPlayersInBuzzerList: () => {
      const g = getGameRef();
      const players = getPlayers(g);
      const answers = getRoundAnswers(g);
      return players.every((p) => answers.some((a) => a.playerId === p.id));
    },
  },
}).createMachine({
  id: "RoundMachine",
  initial: "IntroScreen",
  context: {},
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
        input: () => ({
          questionText: getCurrentQuestion(getGameRef())?.text ?? "",
        }),
      },
      initial: "Questioning",
      on: {
        wordTimeout: {
          actions: "forwardWordTimeout",
        },
        "xstate.done.actor.questionReveal": {
          target: "OptionsReveal",
        },
      },
      states: {
        Questioning: {
          on: {
            playerBuzz: {
              target: "GivingAnswer",
              actions: ["addAnswerOnBuzz", "forwardPauseQuestioning"],
            },
          },
        },
        GivingAnswer: {
          on: {
            answerSubmit: {
              target: "AnswerEvaluation",
              actions: "setAnswerGiven",
            },
            playerBuzz: {
              target: "GivingAnswer",
              actions: "addAnswerOnBuzz",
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
              },
              {
                target: "#RoundMachine.AnswerReveal",
                guard: "allPlayersInBuzzerList",
              },
              {
                target: "Questioning",
                actions: "forwardRunQuestioning",
              },
            ],
            playerBuzz: {
              target: "AnswerEvaluation",
              actions: "addAnswerOnBuzz",
            },
          },
        },
        AnswerCorrect: {
          on: {
            goToScoring: {
              target: "#RoundMachine.Scoring",
              actions: "applyScoring",
            },
          },
        },
        AnswerWrong: {
          on: {
            nextBuzzer: [
              {
                target: "GivingAnswer",
                guard: "thereAreMoreBuzzers",
              },
              {
                target: "#RoundMachine.AnswerReveal",
                guard: "allPlayersInBuzzerList",
              },
              {
                target: "Questioning",
                actions: "forwardRunQuestioning",
              },
            ],
            playerBuzz: {
              target: "AnswerWrong",
              actions: "addAnswerOnBuzz",
            },
          },
        },
      },
    },
    OptionsReveal: {
      on: {
        selectOption: {
          target: "OptionsReveal",
          actions: "doAddOptionAnswer",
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
    AnswerReveal: {
      on: {
        goToScoring: {
          target: "Scoring",
          actions: "applyScoring",
        },
      },
    },
    CorrectOptionReveal: {
      on: {
        correctOptionTimeout: {
          target: "Scoring",
          actions: "applyScoring",
        },
      },
    },
    Scoring: {
      on: {
        finishRound: {
          target: "FinishedRound",
        },
      },
    },
    FinishedRound: {
      type: "final",
    },
  },
});
