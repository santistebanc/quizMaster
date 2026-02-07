import { useEffect, useState } from "react";
import { useMachine, useSelector } from "@xstate/react";
import type { ActorRefFrom } from "xstate";
import { questionRevealMachine } from "./questionRevealMachine";
import { roundMachine } from "./roundMachine";
import { gameMachine } from "./gameMachine";
import {
  useGameStore,
  getPlayers,
  getCurrentQuestion,
  getRoundAnswers,
  getBuzzerPlayers,
  getCurrentBuzzer,
  getPlayerPoints,
  getSelectedOptions,
} from "./gameStore";
import type { User, Answer } from "./types";
import "./App.css";

const ALL_EVENTS = [
  "wordTimeout",
  "introTimeout",
  "categoryTimeout",
  "answerSubmit",
  "nextBuzzer",
  "skipEvaluation",
  "evaluateCorrect",
  "evaluateWrong",
  "selectOption",
  "optionsTimeout",
  "selectedOptionsTimeout",
  "correctOptionTimeout",
  "goToScoring",
  "finishRound",
] as const;

type RevealActorRef = ActorRefFrom<typeof questionRevealMachine>;

function formatStateValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null) {
    return Object.entries(value)
      .map(([key, val]) => `${key}.${formatStateValue(val)}`)
      .join(", ");
  }
  return String(value);
}

/** Reactive display of the word-by-word reveal from the child actor */
function WordRevealDisplay({
  actorRef,
  words,
}: {
  actorRef: RevealActorRef;
  words: string[];
}) {
  const currentWordIndex = useSelector(
    actorRef,
    (s) => s.context.currentWordIndex
  );
  return (
    <>
      {words.map((word: string, i: number) => (
        <span
          key={i}
          className={`word ${i <= currentWordIndex ? "revealed" : "hidden"}`}
        >
          {word}{" "}
        </span>
      ))}
    </>
  );
}

/** Reactive display of the reveal actor's state */
function RevealStateValue({ actorRef }: { actorRef: RevealActorRef }) {
  const stateValue = useSelector(actorRef, (s) => s.value);
  return <>{String(stateValue)}</>;
}

/** Subscribes to the child actor and tracks which forwarded events it can handle */
function useRevealActorCan(actorRef: RevealActorRef | undefined) {
  const [canSet, setCanSet] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!actorRef) {
      setCanSet(new Set());
      return;
    }

    const update = () => {
      const snap = actorRef.getSnapshot();
      const next = new Set<string>();
      if (snap.can({ type: "wordTimeout" })) next.add("wordTimeout");
      setCanSet(next);
    };

    update();
    const sub = actorRef.subscribe(update);
    return () => sub.unsubscribe();
  }, [actorRef]);

  return canSet;
}

const FORWARDED_EVENTS = new Set(["wordTimeout"]);

type RoundActorRef = ActorRefFrom<typeof roundMachine>;

/** Small component to show a player's total points reactively */
function PlayerPoints({ playerId }: { playerId: string }) {
  const points = useGameStore((g) => getPlayerPoints(g, playerId));
  return <span className="player-points"> ({points}pts)</span>;
}

/** All round-level UI — receives the round actor ref from the game machine */
function RoundView({ roundRef }: { roundRef: RoundActorRef }) {
  const snapshot = useSelector(roundRef, (s) => s);
  const send = roundRef.send;

  // Read from the global store
  const players = useGameStore(getPlayers);
  const question = useGameStore(getCurrentQuestion);
  const answers = useGameStore(getRoundAnswers);
  const buzzerPlayers = useGameStore(getBuzzerPlayers);
  const currentBuzzer = useGameStore(getCurrentBuzzer);
  const selectedOptions = useGameStore(getSelectedOptions);

  const currentState = formatStateValue(snapshot.value);

  const questionRevealRef = snapshot.children
    .questionReveal as RevealActorRef | undefined;

  const PRE_REVEAL_STATES = new Set(["IntroScreen", "CategoryReveal"]);
  const topState =
    typeof snapshot.value === "string"
      ? snapshot.value
      : Object.keys(snapshot.value)[0];
  const revealFinished =
    !questionRevealRef && !PRE_REVEAL_STATES.has(topState);

  const childCan = useRevealActorCan(questionRevealRef);

  const canSend = (eventType: string) => {
    const parentCan = snapshot.can({ type: eventType } as never);
    if (!parentCan) return false;
    if (FORWARDED_EVENTS.has(eventType)) {
      return childCan.has(eventType);
    }
    return true;
  };

  const questionWords = question?.text.split(/\s+/) ?? [];
  const [answerInput, setAnswerInput] = useState("");
  const [optionPlayerId, setOptionPlayerId] = useState("");
  const [optionAnswer, setOptionAnswer] = useState("");

  const playersUnanswered = players.filter(
    (p: User) => !answers.some((a: Answer) => a.playerId === p.id)
  );

  useEffect(() => {
    if (!canSend("selectOption")) return;
    if (
      !optionPlayerId ||
      !playersUnanswered.some((p: User) => p.id === optionPlayerId)
    ) {
      setOptionPlayerId(playersUnanswered[0]?.id ?? "");
    }
    if (
      !optionAnswer ||
      !question?.options.includes(optionAnswer)
    ) {
      setOptionAnswer(question?.options[0] ?? "");
    }
  }, [
    canSend("selectOption"),
    optionPlayerId,
    optionAnswer,
    playersUnanswered,
    question?.options,
  ]);

  return (
    <>
      <section className="state-panel">
        <h2>Round State</h2>
        <div className="state-badge">{currentState}</div>
        {questionRevealRef && (
          <div className="state-badge reveal-badge">
            Reveal: <RevealStateValue actorRef={questionRevealRef} />
          </div>
        )}
      </section>

      <section className="context-panel">
        {answers.length > 0 && (
          <div className="answers-list">
            <h3 className="answers-list-heading">Round Answers</h3>
            <ul className="answers-list-ul">
              {answers.map((a: Answer) => {
                const name =
                  players.find((p: User) => p.id === a.playerId)?.name ??
                  a.playerId;
                const isCurrent = currentBuzzer?.playerId === a.playerId;
                return (
                  <li
                    key={a.playerId}
                    className={`answer-item ${isCurrent ? "answer-item-current" : ""}`}
                  >
                    <div className="answer-item-row">
                      <span className="answer-item-name">{name}</span>
                      <span
                        className={`answer-item-status answer-item-status--${a.evaluation ?? "unknown"}`}
                      >
                        {a.evaluation ?? "unknown"}
                      </span>
                      {a.pointsGiven !== 0 && (
                        <span className="answer-item-points">
                          {a.pointsGiven > 0 ? "+" : ""}
                          {a.pointsGiven}pts
                        </span>
                      )}
                    </div>
                    <div className="answer-item-row">
                      <span className="answer-item-label">Buzzed:</span>
                      <span className="answer-item-value">
                        {a.buzzed ? "yes" : "no"}
                      </span>
                    </div>
                    <div className="answer-item-row">
                      <span className="answer-item-label">Answer given:</span>
                      <span className="answer-item-value">
                        {a.answerGiven != null && a.answerGiven !== ""
                          ? a.answerGiven
                          : "—"}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {buzzerPlayers.length > 0 && (
          <div className="answers-list">
            <h3 className="answers-list-heading">Buzzer Order</h3>
            <span className="context-value">
              {buzzerPlayers.map((a: Answer, i: number) => {
                const name =
                  players.find((p: User) => p.id === a.playerId)?.name ??
                  a.playerId;
                return (
                  <span key={a.playerId}>
                    {i > 0 && ", "}
                    <span
                      className={
                        currentBuzzer?.playerId === a.playerId
                          ? "answering-highlight"
                          : ""
                      }
                    >
                      {name}
                    </span>
                  </span>
                );
              })}
            </span>
          </div>
        )}
        {selectedOptions.length > 0 && (
          <div className="answers-list">
            <h3 className="answers-list-heading">Selected Options</h3>
            <span className="context-value">
              {selectedOptions.map((a: Answer, i: number) => {
                const name =
                  players.find((p: User) => p.id === a.playerId)?.name ??
                  a.playerId;
                return (
                  <span key={a.playerId}>
                    {i > 0 && ", "}
                    {name}: {a.answerGiven} ({a.evaluation})
                  </span>
                );
              })}
            </span>
          </div>
        )}
      </section>

      {question && (
        <section className="question-panel">
          <h2>Current Question</h2>
          <div className="question-card">
            <span className="question-category">{question.category}</span>
            <p className="question-text">
              {questionRevealRef ? (
                <WordRevealDisplay
                  actorRef={questionRevealRef}
                  words={questionWords}
                />
              ) : (
                questionWords.map((word: string, i: number) => (
                  <span
                    key={i}
                    className={`word ${revealFinished ? "revealed" : "hidden"}`}
                  >
                    {word}{" "}
                  </span>
                ))
              )}
            </p>
            <div className="question-options">
              {question.options.map((opt: string) => (
                <span key={opt} className="option-chip">
                  {opt}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="events-panel">
        <h2>Events</h2>
        <div className="events-grid">
          {ALL_EVENTS.filter(
            (e) =>
              e !== "answerSubmit" &&
              e !== "selectOption" &&
              canSend(e)
          ).map((eventType) => (
            <button
              key={eventType}
              className="event-btn enabled"
              onClick={() => send({ type: eventType } as never)}
            >
              {eventType}
            </button>
          ))}
        </div>
        {canSend("answerSubmit") && (
          <div className="answer-submit-row">
            <input
              type="text"
              placeholder="Answer..."
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  send({ type: "answerSubmit", answerGiven: answerInput });
                  setAnswerInput("");
                }
              }}
            />
            <button
              className="event-btn enabled"
              onClick={() => {
                send({ type: "answerSubmit", answerGiven: answerInput });
                setAnswerInput("");
              }}
            >
              answerSubmit
            </button>
          </div>
        )}
        {canSend("selectOption") && (
          <div className="answer-submit-row">
            {playersUnanswered.length === 0 ? (
              <span className="all-answered-msg">
                All players have answered
              </span>
            ) : (
              <>
                <select
                  value={
                    playersUnanswered.some(
                      (p: User) => p.id === optionPlayerId
                    )
                      ? optionPlayerId
                      : playersUnanswered[0]?.id ?? ""
                  }
                  onChange={(e) => setOptionPlayerId(e.target.value)}
                  className="option-player-select"
                >
                  {playersUnanswered.map((p: User) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <select
                  value={
                    question?.options.includes(optionAnswer)
                      ? optionAnswer
                      : question?.options[0] ?? ""
                  }
                  onChange={(e) => setOptionAnswer(e.target.value)}
                  className="option-answer-input"
                >
                  {question?.options.map((opt: string) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <button
                  className="event-btn enabled"
                  onClick={() => {
                    const playerId =
                      optionPlayerId || (playersUnanswered[0]?.id ?? "");
                    const answerGiven =
                      optionAnswer || (question?.options[0] ?? "");
                    if (playerId && answerGiven) {
                      send({
                        type: "selectOption",
                        playerId,
                        answerGiven,
                      });
                      setOptionPlayerId("");
                      setOptionAnswer("");
                    }
                  }}
                >
                  selectOption
                </button>
              </>
            )}
          </div>
        )}
        <h3 className="buzz-heading">Player Buzz</h3>
        <div className="events-grid">
          {canSend("playerBuzz") &&
            players
              .filter(
                (p: User) =>
                  !answers.some((a: Answer) => a.playerId === p.id)
              )
              .map((player: User) => (
                <button
                  key={player.id}
                  className="event-btn buzz"
                  onClick={() =>
                    send({ type: "playerBuzz", playerId: player.id })
                  }
                >
                  {player.name}
                </button>
              ))}
        </div>
      </section>
    </>
  );
}

function Scoreboard() {
  const players = useGameStore(getPlayers);
  const game = useGameStore((g) => g);
  const sorted = [...players].sort(
    (a, b) => getPlayerPoints(game, b.id) - getPlayerPoints(game, a.id)
  );
  return (
    <section className="scoreboard">
      <h2>Scoreboard</h2>
      <div className="scoreboard-list">
        {sorted.map((p: User, i: number) => (
          <div key={p.id} className="scoreboard-entry">
            <span className="scoreboard-rank">{i + 1}</span>
            <span className="scoreboard-name">{p.name}</span>
            {p.isAdmin && <span className="admin-badge">admin</span>}
            <PlayerPoints playerId={p.id} />
          </div>
        ))}
      </div>
    </section>
  );
}

function App() {
  const [gameSnapshot, gameSend] = useMachine(gameMachine);
  const gameState = gameSnapshot.value;
  const currentRound = useGameStore((g) => g.currentRound);
  const totalRounds = useGameStore((g) => g.rounds.length);

  const roundRef = gameSnapshot.children.round as RoundActorRef | undefined;

  return (
    <div className="app">
      <header className="header">
        <h1>SnapQuiz</h1>
        <span className="subtitle">Multiplayer Quiz Machine</span>
      </header>

      <Scoreboard />

      <section className="state-panel">
        <h2>Game State</h2>
        <div className="state-badge">{String(gameState)}</div>
        {currentRound != null && (
          <div className="state-badge reveal-badge">
            Round {currentRound + 1} / {totalRounds}
          </div>
        )}
      </section>

      {gameState === "Lobby" && (
        <section className="events-panel">
          <h2>Lobby</h2>
          <button
            className="event-btn enabled"
            onClick={() => gameSend({ type: "startGame" })}
          >
            startGame
          </button>
        </section>
      )}

      {roundRef && <RoundView roundRef={roundRef} />}

      {gameState === "RoundComplete" && (
        <section className="events-panel">
          <h2>Round Complete</h2>
          <div className="events-grid">
            <button
              className="event-btn enabled"
              onClick={() => gameSend({ type: "nextRound" })}
            >
              nextRound
            </button>
            <button
              className="event-btn enabled"
              onClick={() => gameSend({ type: "resetGame" })}
            >
              resetGame
            </button>
          </div>
        </section>
      )}

      {gameState === "PlayingRound" && (
        <section className="events-panel">
          <div className="events-grid">
            <button
              className="event-btn enabled"
              onClick={() => gameSend({ type: "resetGame" })}
            >
              resetGame
            </button>
          </div>
        </section>
      )}

      {gameState === "GameOver" && (
        <section className="events-panel">
          <h2>Game Over</h2>
          <button
            className="event-btn enabled"
            onClick={() => gameSend({ type: "resetGame" })}
          >
            resetGame
          </button>
        </section>
      )}
    </div>
  );
}

export default App;
