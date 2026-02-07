import { setup } from "xstate";
import { roundMachine } from "./roundMachine";
import { getGameRef, setCurrentRound, resetAllAnswers } from "./gameLogic";

export const gameMachine = setup({
  types: {
    context: {} as Record<string, never>,
    events: {} as
      | { type: "startGame" }
      | { type: "nextRound" }
      | { type: "resetGame" },
  },
  actors: {
    round: roundMachine,
  },
  actions: {
    startFirstRound: () => {
      setCurrentRound(0);
    },
    advanceRound: () => {
      const g = getGameRef();
      const next = (g.currentRound ?? -1) + 1;
      if (next < g.rounds.length) {
        setCurrentRound(next);
      }
    },
    resetGame: () => {
      resetAllAnswers();
      setCurrentRound(null);
    },
  },
  guards: {
    hasMoreRounds: () => {
      const g = getGameRef();
      const next = (g.currentRound ?? -1) + 1;
      return next < g.rounds.length;
    },
  },
}).createMachine({
  id: "GameMachine",
  initial: "Lobby",
  context: {},
  states: {
    Lobby: {
      on: {
        startGame: {
          target: "PlayingRound",
          actions: "startFirstRound",
        },
      },
    },
    PlayingRound: {
      invoke: {
        src: "round",
        id: "round",
      },
      on: {
        "xstate.done.actor.round": {
          target: "RoundComplete",
        },
        resetGame: {
          target: "Lobby",
          actions: "resetGame",
        },
      },
    },
    RoundComplete: {
      on: {
        nextRound: [
          {
            target: "PlayingRound",
            guard: "hasMoreRounds",
            actions: "advanceRound",
          },
          {
            target: "GameOver",
          },
        ],
        resetGame: {
          target: "Lobby",
          actions: "resetGame",
        },
      },
    },
    GameOver: {
      on: {
        resetGame: {
          target: "Lobby",
          actions: "resetGame",
        },
      },
    },
  },
});
