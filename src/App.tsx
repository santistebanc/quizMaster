import { useEffect, useState } from "react";
import { useMachine, useSelector } from "@xstate/react";
import type { ActorRefFrom } from "xstate";
import { questionRevealMachine } from "./questionRevealMachine";
import { roundMachine } from "./roundMachine";
import type { Question, Player } from "./types";
import "./App.css";

const sampleQuestions: Question[] = [
  {
    id: "q1",
    text: "What is the capital of France?",
    answer: "Paris",
    options: ["London", "Paris", "Berlin", "Madrid"],
    date_created: "2026-01-01",
    category: "Geography",
  },
  {
    id: "q2",
    text: "Which planet is known as the Red Planet?",
    answer: "Mars",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    date_created: "2026-01-02",
    category: "Science",
  },
  {
    id: "q3",
    text: "Who painted the Mona Lisa?",
    answer: "Leonardo da Vinci",
    options: ["Michelangelo", "Leonardo da Vinci", "Raphael", "Donatello"],
    date_created: "2026-01-03",
    category: "Art",
  },
];

const samplePlayers: Player[] = [
  { id: "p1", points: 0, name: "Alice" },
  { id: "p2", points: 0, name: "Bob" },
  { id: "p3", points: 0, name: "Charlie" },
];

const ALL_EVENTS = [
  "wordTimeout",
  "questionTimeout",
  "introTimeout",
  "categoryTimeout",
  "answerSubmit",
  "buzzTimeout",
  "nextBuzzer",
  "skipEvaluation",
  "evaluateCorrect",
  "evaluateWrong",
  "selectOption",
  "optionsTimeout",
  "selectedOptionsTimeout",
  "correctOptionTimeout",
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
      {words.map((word, i) => (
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

function App() {
  const [snapshot, send] = useMachine(roundMachine, {
    input: {
      question: sampleQuestions[0],
      players: samplePlayers,
    },
  });

  const currentState = formatStateValue(snapshot.value);
  const {
    question,
    players,
    answers,
    currentBuzzerPlayerIndex,
  } = snapshot.context;

  const questionRevealRef = snapshot.children
    .questionReveal as RevealActorRef | undefined;

  const childCan = useRevealActorCan(questionRevealRef);

  const canSend = (eventType: string) => {
    const parentCan = snapshot.can({ type: eventType } as never);
    if (!parentCan) return false;
    // For forwarded events, also check the child actor can handle them
    if (FORWARDED_EVENTS.has(eventType)) {
      return childCan.has(eventType);
    }
    return true;
  };

  const questionWords = question.text.split(/\s+/) ?? [];
  const [answerInput, setAnswerInput] = useState("");
  const [optionPlayerId, setOptionPlayerId] = useState("");
  const [optionAnswer, setOptionAnswer] = useState("");

  const playersUnanswered = players.filter(
    (p: Player) => !answers.some((a) => a.playerId === p.id)
  );

  useEffect(() => {
    if (!canSend("selectOption")) return;
    if (
      !optionPlayerId ||
      !playersUnanswered.some((p: Player) => p.id === optionPlayerId)
    ) {
      setOptionPlayerId(playersUnanswered[0]?.id ?? "");
    }
    if (
      !optionAnswer ||
      !question.options.includes(optionAnswer)
    ) {
      setOptionAnswer(question.options[0] ?? "");
    }
  }, [
    canSend("selectOption"),
    optionPlayerId,
    optionAnswer,
    playersUnanswered,
    question.options,
  ]);

  return (
    <div className="app">
      <header className="header">
        <h1>SnapQuiz</h1>
        <span className="subtitle">Multiplayer Quiz Machine</span>
      </header>

      <section className="state-panel">
        <h2>Current State</h2>
        <div className="state-badge">{currentState}</div>
        {questionRevealRef && (
          <div className="state-badge reveal-badge">
            Reveal: <RevealStateValue actorRef={questionRevealRef} />
          </div>
        )}
      </section>

      <section className="context-panel">
        <h2>Context</h2>
        <div className="context-grid">
          <div className="context-card">
            <span className="context-label">Players</span>
            <span className="context-value">
              {players.map((p: Player) => p.name).join(", ")}
            </span>
          </div>
        </div>
        {answers.length > 0 && (
          <div className="answers-list">
            <h3 className="answers-list-heading">Answers</h3>
            <ul className="answers-list-ul">
              {answers.map((a, i: number) => {
                const name = players.find((p: Player) => p.id === a.playerId)?.name ?? a.playerId;
                const isAnswering = currentBuzzerPlayerIndex === i;
                return (
                  <li
                    key={a.playerId}
                    className={`answer-item ${isAnswering ? "answer-item-current" : ""}`}
                  >
                    <div className="answer-item-row">
                      <span className="answer-item-name">{name}</span>
                      <span className={`answer-item-status answer-item-status--${a.status}`}>
                        {a.status}
                      </span>
                    </div>
                    <div className="answer-item-row">
                      <span className="answer-item-label">Buzzed:</span>
                      <span className="answer-item-value">{a.buzzed ? "yes" : "no"}</span>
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
      </section>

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
                <span key={i} className="word revealed">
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

      <section className="events-panel">
        <h2>Events</h2>
        <div className="events-grid">
          {ALL_EVENTS.filter((e) => e !== "answerSubmit" && e !== "selectOption" && canSend(e)).map((eventType) => (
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
              <span className="all-answered-msg">All players have answered</span>
            ) : (
              <>
                <select
                  value={
                    playersUnanswered.some((p: Player) => p.id === optionPlayerId)
                      ? optionPlayerId
                      : playersUnanswered[0]?.id ?? ""
                  }
                  onChange={(e) => setOptionPlayerId(e.target.value)}
                  className="option-player-select"
                >
                  {playersUnanswered.map((p: Player) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
                <select
                  value={
                    question.options.includes(optionAnswer)
                      ? optionAnswer
                      : question.options[0] ?? ""
                  }
                  onChange={(e) => setOptionAnswer(e.target.value)}
                  className="option-answer-input"
                >
                  {question.options.map((opt: string) => (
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
                      optionAnswer || (question.options[0] ?? "");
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
              .filter((p: Player) => !answers.some((a) => a.playerId === p.id))
              .map((player: Player) => (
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
    </div>
  );
}

export default App;
