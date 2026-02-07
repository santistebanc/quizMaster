/**
 * processEvent — single reducer that handles all game & round state transitions.
 *
 * Game flow:
 *
 *   Lobby ──startGame──▸ PlayingRound ──(round ends)──▸ RoundComplete
 *                                                          │
 *                                ┌─nextRound (more)────────┘
 *                                │
 *                                ▸ PlayingRound ...
 *                                │
 *                                └─nextRound (none)──▸ GameOver
 *
 *   (resetGame from any state returns to Lobby)
 *
 * Round flow (within PlayingRound):
 *
 *   IntroScreen ──▸ CategoryReveal ──▸ Questioning
 *                                        │
 *                  ┌── playerBuzz ────────┘
 *                  ▾
 *              GivingAnswer ──answerSubmit──▸ AnswerEvaluation
 *                                               │        │
 *                             evaluateCorrect ──┘        └── evaluateWrong
 *                             ▾                               ▾
 *                         AnswerCorrect                  AnswerWrong
 *                             │                               │
 *                             └── goToScoring ──▸ Scoring     └── nextBuzzer ──▸ (resolve*)
 *
 *   Questioning ──(all words revealed)──▸ OptionsReveal ──▸ SelectedOptionsReveal
 *                                            ──▸ CorrectOptionReveal ──▸ Scoring
 *
 *   Scoring ──finishRound──▸ FinishedRound ──▸ (back to game: RoundComplete)
 *
 *   * resolve = GivingAnswer (more buzzers) | AnswerReveal (all buzzed) | Questioning (resume)
 */

import type { Game } from "./types";
import { ROUND_STATE } from "./states";
import {
  getPlayers,
  getCurrentQuestion,
  getRoundAnswers,
  getCurrentBuzzer,
  addBuzzAnswer,
  setAnswerGiven,
  setEvaluation,
  addOptionAnswer,
  givePoints,
  resetAllAnswers,
} from "./gameLogic";
import type { GameEvent, RoundEvent } from "./protocol";

type AnyEvent = GameEvent | RoundEvent;

// ── Helpers ─────────────────────────────────────────

function initReveal(game: Game) {
  const q = getCurrentQuestion(game);
  game.revealWords = q ? q.text.split(/\s+/) : [];
  game.revealIndex = -1;
  game.revealPaused = false;
}

function startRound(game: Game) {
  game.roundState = ROUND_STATE.IntroScreen;
  game.revealIndex = -1;
  game.revealWords = [];
  game.revealPaused = false;
}

function allPlayersInBuzzerList(game: Game): boolean {
  const players = getPlayers(game);
  const answers = getRoundAnswers(game);
  return players.every((p) => answers.some((a) => a.playerId === p.id));
}

function resolveNextAfterWrongOrSkip(game: Game) {
  if (getCurrentBuzzer(game) !== null) {
    game.roundState = ROUND_STATE.GivingAnswer;
    return;
  }
  if (allPlayersInBuzzerList(game)) {
    game.roundState = ROUND_STATE.AnswerReveal;
    return;
  }
  game.roundState = ROUND_STATE.Questioning;
  game.revealPaused = false;
}

// ── Main Reducer ────────────────────────────────────

export function processEvent(game: Game, event: AnyEvent): void {
  const { gameState, roundState } = game;

  // ── Game-level transitions ────────────────────────

  if (gameState === "Lobby" && event.type === "startGame") {
    game.gameState = "PlayingRound";
    game.currentRound = 0;
    startRound(game);
    return;
  }

  if (gameState === "RoundComplete" && event.type === "nextRound") {
    const next = (game.currentRound ?? -1) + 1;
    if (next < game.rounds.length) {
      game.gameState = "PlayingRound";
      game.currentRound = next;
      startRound(game);
    } else {
      game.gameState = "GameOver";
    }
    return;
  }

  if (event.type === "resetGame") {
    resetAllAnswers(game);
    game.currentRound = null;
    game.gameState = "Lobby";
    game.roundState = null;
    game.revealIndex = -1;
    game.revealWords = [];
    game.revealPaused = false;
    return;
  }

  // ── Round transitions (only when PlayingRound) ────

  if (gameState !== "PlayingRound" || !roundState) return;

  switch (roundState) {
    case ROUND_STATE.IntroScreen:
      if (event.type === "introTimeout") {
        game.roundState = ROUND_STATE.CategoryReveal;
      }
      break;

    case ROUND_STATE.CategoryReveal:
      if (event.type === "categoryTimeout") {
        game.roundState = ROUND_STATE.Questioning;
        initReveal(game);
      }
      break;

    case ROUND_STATE.Questioning:
      if (event.type === "wordTimeout") {
        if (!game.revealPaused) {
          if (game.revealIndex + 1 < game.revealWords.length) {
            game.revealIndex++;
          } else {
            game.roundState = ROUND_STATE.OptionsReveal;
          }
        }
      } else if (event.type === "playerBuzz") {
        addBuzzAnswer(game, event.playerId);
        game.revealPaused = true;
        game.roundState = ROUND_STATE.GivingAnswer;
      }
      break;

    case ROUND_STATE.GivingAnswer:
      if (event.type === "wordTimeout") {
        if (!game.revealPaused) {
          if (game.revealIndex + 1 < game.revealWords.length) {
            game.revealIndex++;
          } else {
            game.roundState = ROUND_STATE.OptionsReveal;
          }
        }
      } else if (event.type === "answerSubmit") {
        const buzzer = getCurrentBuzzer(game);
        if (buzzer) setAnswerGiven(game, buzzer.playerId, event.answerGiven);
        game.roundState = ROUND_STATE.AnswerEvaluation;
      } else if (event.type === "playerBuzz") {
        addBuzzAnswer(game, event.playerId);
      }
      break;

    case ROUND_STATE.AnswerEvaluation:
      if (event.type === "wordTimeout") {
        if (!game.revealPaused) {
          if (game.revealIndex + 1 < game.revealWords.length) {
            game.revealIndex++;
          } else {
            game.roundState = ROUND_STATE.OptionsReveal;
          }
        }
      } else if (event.type === "evaluateCorrect") {
        const buzzer = getCurrentBuzzer(game);
        if (buzzer) setEvaluation(game, buzzer.playerId, "correct");
        game.roundState = ROUND_STATE.AnswerCorrect;
      } else if (event.type === "evaluateWrong") {
        const buzzer = getCurrentBuzzer(game);
        if (buzzer) setEvaluation(game, buzzer.playerId, "wrong");
        game.roundState = ROUND_STATE.AnswerWrong;
      } else if (event.type === "skipEvaluation") {
        resolveNextAfterWrongOrSkip(game);
      } else if (event.type === "playerBuzz") {
        addBuzzAnswer(game, event.playerId);
      }
      break;

    case ROUND_STATE.AnswerCorrect:
      if (event.type === "wordTimeout") {
        if (!game.revealPaused) {
          if (game.revealIndex + 1 < game.revealWords.length) {
            game.revealIndex++;
          } else {
            game.roundState = ROUND_STATE.OptionsReveal;
          }
        }
      } else if (event.type === "goToScoring") {
        givePoints(game);
        game.roundState = ROUND_STATE.Scoring;
      }
      break;

    case ROUND_STATE.AnswerWrong:
      if (event.type === "wordTimeout") {
        if (!game.revealPaused) {
          if (game.revealIndex + 1 < game.revealWords.length) {
            game.revealIndex++;
          } else {
            game.roundState = ROUND_STATE.OptionsReveal;
          }
        }
      } else if (event.type === "nextBuzzer") {
        resolveNextAfterWrongOrSkip(game);
      } else if (event.type === "playerBuzz") {
        addBuzzAnswer(game, event.playerId);
      }
      break;

    case ROUND_STATE.OptionsReveal:
      if (event.type === "selectOption") {
        addOptionAnswer(game, event.playerId, event.answerGiven);
      } else if (event.type === "optionsTimeout") {
        game.roundState = ROUND_STATE.SelectedOptionsReveal;
      }
      break;

    case ROUND_STATE.SelectedOptionsReveal:
      if (event.type === "selectedOptionsTimeout") {
        game.roundState = ROUND_STATE.CorrectOptionReveal;
      }
      break;

    case ROUND_STATE.AnswerReveal:
      if (event.type === "goToScoring") {
        givePoints(game);
        game.roundState = ROUND_STATE.Scoring;
      }
      break;

    case ROUND_STATE.CorrectOptionReveal:
      if (event.type === "correctOptionTimeout") {
        givePoints(game);
        game.roundState = ROUND_STATE.Scoring;
      }
      break;

    case ROUND_STATE.Scoring:
      if (event.type === "finishRound") {
        game.roundState = ROUND_STATE.FinishedRound;
        game.gameState = "RoundComplete";
      }
      break;
  }
}
