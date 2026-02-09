import * as Logic from "./gameLogic";
import type { Game } from "./types";

/**
 * The State Machine Definition
 * 
 * Maps State -> Event -> (game, payload) => void.
 * The payload type is inferred from the second argument.
 */
export const MACHINE = {
    Lobby: {
        _tags: [],
        $startGame: (game: Game) => {
            if (game.currentRound === null) {
                game.currentRound = 0;
            }
            game.optionsRevealedThisRound = false;
            game.state = "CategoryReveal";
        },
    },

    CategoryReveal: {
        _tags: ["pre-question", "in-round"],
        _timeout: { eventType: "$startQuestion" as const, getMs: (g: Game) => g.config.categoryTimeout },
        $startQuestion: (game: Game) => {
            Logic.initReveal(game);
            game.state = "Questioning";
        },
    },

    Questioning: {
        _tags: ["question-phase", "in-round"],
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
        $revealFullQuestion: (game: Game) => {
            game.revealIndex = game.revealWords.length - 1;
            game.state = "QuestioningComplete";
        },
    },

    QuestioningComplete: {
        _tags: ["question-phase", "in-round"],
        _timeout: { eventType: "$revealOptions" as const, getMs: (g: Game) => g.config.beforeOptionsTimeout },
        playerBuzz: (game: Game, payload: { playerId: string }) => {
            Logic.addBuzzAnswer(game, payload.playerId);
            game.state = "GivingAnswer";
        },
        $revealOptions: (game: Game) => {
            game.optionsRevealedThisRound = true;
            game.state = "OptionsReveal";
        },
    },

    GivingAnswer: {
        _tags: ["question-phase", "in-round"],
        answerSubmit: (game: Game, payload: { playerId: string; answerGiven: string }) => {
            Logic.setAnswerGiven(game, payload.playerId, payload.answerGiven);
            game.state = "AnswerEvaluation";
        },
        $timeoutAnswer: (game: Game) => {
            const currentBuzzer = Logic.getCurrentBuzzer(game);
            if (currentBuzzer) {
                Logic.setAnswerGiven(game, currentBuzzer.playerId, "");
                game.state = "AnswerEvaluation";
            }
        }
    },

    AnswerEvaluation: {
        _tags: ["question-phase", "in-round"],
        $evaluateCorrect: (game: Game) => {
            const currentBuzzer = Logic.getCurrentBuzzer(game);
            if (currentBuzzer) {
                Logic.setEvaluation(game, currentBuzzer.playerId, "correct");
                game.state = "AnswerCorrect";
            }
        },
        $evaluateWrong: (game: Game) => {
            const currentBuzzer = Logic.getCurrentBuzzer(game);
            if (currentBuzzer) {
                Logic.setEvaluation(game, currentBuzzer.playerId, "wrong");
                game.state = "AnswerWrong";
            }
        },
        $skipEvaluation: (game: Game) => {
            Logic.resolveNextAfterWrongOrSkip(game);
        },
    },

    AnswerCorrect: {
        _tags: ["question-phase", "in-round"],
        $goToScoring: (game: Game) => {
            Logic.givePoints(game);
            game.state = "Scoring";
        },
    },

    AnswerWrong: {
        _tags: ["question-phase", "in-round"],
        $nextBuzzer: (game: Game) => {
            Logic.resolveNextAfterWrongOrSkip(game);
        },
    },

    OptionsReveal: {
        _tags: ["in-round"],
        _timeout: { eventType: "$timeoutOptions" as const, getMs: (g: Game) => g.config.optionsTimeout },
        selectOption: (game: Game, payload: { playerId: string; answerGiven: string }) => {
            Logic.addOptionAnswer(game, payload.playerId, payload.answerGiven);
        },
        $timeoutOptions: (game: Game) => {
            game.state = "CorrectOptionReveal";
        },
    },

    CorrectOptionReveal: {
        _tags: ["scoring-done", "in-round"],
        _timeout: { eventType: "$givePoints" as const, getMs: (g: Game) => g.config.correctOptionTimeout },
        $givePoints: (game: Game) => {
            Logic.givePoints(game);
            game.state = "Scoring";
        },
    },

    AnswerReveal: {
        _tags: ["in-round"],
        $goToScoring: (game: Game) => {
            game.state = "Scoring";
        },
    },

    Scoring: {
        _tags: ["scoring-done", "in-round"],
        $finishRound: (game: Game) => {
            if (
                game.currentRound !== null &&
                game.currentRound < game.rounds.length - 1
            ) {
                game.currentRound++;
                game.optionsRevealedThisRound = false;
                game.state = "CategoryReveal";
            } else {
                game.state = "GameOver";
            }
        },
    },

    GameOver: {
        _tags: [],
        $resetGame: (game: Game) => {
            game.state = "Lobby";
            game.currentRound = null;
            game.optionsRevealedThisRound = false;
            Logic.resetAllAnswers(game);
        },
    },
};
