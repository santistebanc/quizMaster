import * as Logic from "./gameLogic";
import type { Game } from "./types";

/** Admin events available in every state. Payloads inferred from handler args. */
const adminHandlers = {
    userKick: (game: Game, e: { userId: string }) => Logic.userKick(game, e.userId),
    userSetName: (game: Game, e: { userId: string; name: string }) =>
        Logic.userSetName(game, e.userId, e.name),
    userSetAdmin: (game: Game, e: { userId: string }) => Logic.userSetAdmin(game, e.userId),
    userSetScore: (game: Game, e: { userId: string; points: number }) =>
        Logic.userSetScore(game, e.userId, e.points),
};

/**
 * The State Machine Definition
 *
 * Maps State -> Event -> (game, payload) => void.
 * The payload type is inferred from the second argument.
 */
export const MACHINE = {
    Lobby: {
        _tags: [],
        ...adminHandlers,
        /** Start game (set round to 0), advance to next round, or go to GameOver if no more rounds. */
        $start: (game: Game) => {
            if (game.currentRound === null) {
                game.currentRound = 0;
            } else {
                game.currentRound++;
            }

            // Check if we've exceeded the number of rounds
            if (game.currentRound >= game.rounds.length) {
                game.state = "GameOver";
            } else {
                game.optionsRevealedThisRound = false;
                game.state = "CategoryReveal";
            }
        },
        /** Reset game state to initial lobby (clears round counter, answers, and overrides). */
        $reset: (game: Game) => {
            game.currentRound = null;
            game.optionsRevealedThisRound = false;
            game.pointsOverride = undefined;
            Logic.resetAllAnswers(game);
        },
    },

    CategoryReveal: {
        _tags: ["pre-question", "in-round"],
        ...adminHandlers,
        _timeout: { eventType: "$next" as const, getMs: (g: Game) => g.config.categoryTimeout },
        $next: (game: Game) => {
            Logic.initReveal(game);
            game.state = "Questioning";
        },
    },

    Questioning: {
        _tags: ["question-phase", "in-round"],
        ...adminHandlers,
        _timeout: {
            eventType: "wordTick" as const,
            getMs: (g: Game) => {
                const r = g.currentRound;
                if (r == null) return 0;
                const q = g.rounds[r]?.question;
                if (!q) return 0;
                const words = q.text.trim().split(/\s+/).filter(Boolean).length;
                return words > 0 ? q.ttsDuration / words : q.ttsDuration;
            },
        },
        wordTick: (game: Game) => {
            Logic.tickWordReveal(game);
        },
        playerBuzz: (game: Game, payload: { playerId: string }) => {
            Logic.addBuzzAnswer(game, payload.playerId);
            game.state = "GivingAnswer";
        },
        $next: (game: Game) => {
            game.revealIndex = game.revealWords.length - 1;
            game.optionsRevealedThisRound = true;
            game.state = "OptionsReveal";
        },
    },

    QuestioningComplete: {
        _tags: ["question-phase", "in-round"],
        ...adminHandlers,
        _timeout: { eventType: "$next" as const, getMs: (g: Game) => g.config.beforeOptionsTimeout },
        playerBuzz: (game: Game, payload: { playerId: string }) => {
            Logic.addBuzzAnswer(game, payload.playerId);
            game.state = "GivingAnswer";
        },
        $next: (game: Game) => {
            game.optionsRevealedThisRound = true;
            game.state = "OptionsReveal";
        },
    },

    GivingAnswer: {
        _tags: ["question-phase", "in-round"],
        ...adminHandlers,
        playerBuzz: (game: Game, payload: { playerId: string }) => {
            Logic.addBuzzAnswer(game, payload.playerId);
        },
        answerSubmit: (game: Game, payload: { playerId: string; answerGiven: string }) => {
            Logic.setAnswerGiven(game, payload.playerId, payload.answerGiven);
            game.state = "AnswerEvaluation";
        },
        $skip: (game: Game) => {
            const currentBuzzer = Logic.getCurrentBuzzer(game);
            if (currentBuzzer) {
                Logic.setAnswerGiven(game, currentBuzzer.playerId, "");
                game.state = "AnswerEvaluation";
            }
        }
    },

    AnswerEvaluation: {
        _tags: ["question-phase", "in-round"],
        ...adminHandlers,
        $correct: (game: Game) => {
            const currentBuzzer = Logic.getCurrentBuzzer(game);
            if (currentBuzzer) {
                Logic.setEvaluation(game, currentBuzzer.playerId, "correct");
                Logic.givePoints(game);
                if (game.revealWords.length > 0) {
                    game.revealIndex = game.revealWords.length - 1;
                }
                game.state = "AnswerCorrect";
            }
        },
        $wrong: (game: Game) => {
            const currentBuzzer = Logic.getCurrentBuzzer(game);
            if (currentBuzzer) {
                Logic.setEvaluation(game, currentBuzzer.playerId, "wrong");
                Logic.givePoints(game);
                game.state = "AnswerWrong";
            }
        },
    },

    AnswerCorrect: {
        _tags: ["question-phase", "in-round"],
        ...adminHandlers,
        $next: (game: Game) => {
            Logic.finishRoundToLobby(game);
        },
    },

    AnswerWrong: {
        _tags: ["question-phase", "in-round"],
        ...adminHandlers,
        $next: (game: Game) => {
            Logic.resolveNextAfterWrongOrSkip(game);
        },
    },

    OptionsReveal: {
        _tags: ["in-round"],
        ...adminHandlers,
        _timeout: { eventType: "$next" as const, getMs: (g: Game) => g.config.optionsTimeout },
        selectOption: (game: Game, payload: { playerId: string; answerGiven: string }) => {
            Logic.addOptionAnswer(game, payload.playerId, payload.answerGiven);
        },
        $next: (game: Game) => {
            Logic.givePoints(game);
            game.state = "CorrectOptionReveal";
        },
    },

    CorrectOptionReveal: {
        _tags: ["scoring-done", "in-round"],
        ...adminHandlers,
        $next: (game: Game) => {
            Logic.finishRoundToLobby(game);
        },
    },

    AnswerReveal: {
        _tags: ["in-round"],
        ...adminHandlers,
        $next: (game: Game) => {
            Logic.finishRoundToLobby(game);
        },
    },

    GameOver: {
        _tags: [],
        ...adminHandlers,
        /** Exit GameOver screen and return to Lobby without modifying game state. */
        $exit: (game: Game) => {
            game.state = "Lobby";
        },
    },
};
