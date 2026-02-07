import type * as Party from "partykit/server";
import { createActor, type AnyActorRef } from "xstate";
import { gameMachine } from "../src/shared/gameMachine";
import { setGameRef, getGameRef } from "../src/shared/gameLogic";
import { initialGame } from "../src/shared/mockData";
import type { Game, User } from "../src/shared/types";
import type {
  ClientMessage,
  ServerMessage,
  GameEvent,
} from "../src/shared/protocol";

function formatStateValue(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null) {
    return Object.entries(value)
      .map(([key, val]) => `${key}.${formatStateValue(val)}`)
      .join(", ");
  }
  return String(value);
}

const GAME_EVENTS = new Set(["startGame", "nextRound", "resetGame"]);

export default class QuizServer implements Party.Server {
  game: Game;
  gameActor: ReturnType<typeof createActor<typeof gameMachine>>;

  constructor(readonly room: Party.Room) {
    this.game = structuredClone(initialGame);
    this.game.roomId = room.id;
    setGameRef(this.game);
    this.gameActor = createActor(gameMachine);
    this.gameActor.start();
  }

  onConnect(connection: Party.Connection, ctx: Party.ConnectionContext) {
    // Parse join info from query params
    const url = new URL(ctx.request.url);
    const name = url.searchParams.get("name") || "Anonymous";
    const userType = url.searchParams.get("userType") as
      | "screen"
      | "player"
      | "admin"
      | null;
    const deviceId = url.searchParams.get("deviceId");

    if (!userType || !["screen", "player", "admin"].includes(userType)) {
      connection.send(
        JSON.stringify({
          type: "error",
          message: "Invalid userType. Must be screen, player, or admin.",
        } satisfies ServerMessage)
      );
      return;
    }

    // Use deviceId as the stable user identity; fall back to connection.id
    const userId = deviceId || connection.id;

    // Check if this device already has a user in the game (reconnect)
    const existingUser = this.game.users.find((u) => u.id === userId);
    if (existingUser) {
      // Update the existing user's name/type in case they changed on rejoin
      existingUser.name = name;
      existingUser.type = userType === "admin" ? "player" : userType;
      existingUser.isAdmin = userType === "admin";
    } else {
      // Create new user
      const user: User = {
        id: userId,
        type: userType === "admin" ? "player" : userType,
        isAdmin: userType === "admin",
        name,
      };
      this.game.users = [...this.game.users, user];
    }

    // Store userId on connection state so we can look it up on close
    connection.setState({ userId, userType });

    // Send welcome to the connecting client
    connection.send(
      JSON.stringify({
        type: "welcome",
        userId,
      } satisfies ServerMessage)
    );

    // Broadcast updated state to everyone
    this.broadcastState();
  }

  onMessage(message: string, sender: Party.Connection) {
    let parsed: ClientMessage;
    try {
      parsed = JSON.parse(message as string) as ClientMessage;
    } catch {
      return;
    }

    if (parsed.type !== "event") return;

    const event = parsed.event;
    setGameRef(this.game);

    if (GAME_EVENTS.has(event.type)) {
      this.gameActor.send(event as GameEvent);
    } else {
      // Route to round child actor
      const snapshot = this.gameActor.getSnapshot();
      const roundRef = snapshot.children.round as AnyActorRef | undefined;
      if (roundRef) {
        roundRef.send(event);
      }
    }

    // Broadcast new state after processing
    this.broadcastState();
  }

  onClose(connection: Party.Connection) {
    const state = connection.state as { userId?: string } | null;
    const userId = state?.userId;
    if (!userId) return;

    // Only remove the user if no other active connection shares this userId
    const hasOtherConnection = [...this.room.getConnections()].some(
      (c) => c.id !== connection.id && (c.state as { userId?: string } | null)?.userId === userId
    );

    if (!hasOtherConnection) {
      this.game.users = this.game.users.filter((u) => u.id !== userId);
      this.broadcastState();
    }
  }

  broadcastState() {
    const gameSnapshot = this.gameActor.getSnapshot();
    const gameState = String(gameSnapshot.value);

    let roundState: string | null = null;
    let revealContext: { currentWordIndex: number; words: string[] } | null =
      null;

    // Extract round state if playing
    const roundRef = gameSnapshot.children.round as AnyActorRef | undefined;
    if (roundRef) {
      const roundSnapshot = roundRef.getSnapshot();
      roundState = formatStateValue(roundSnapshot.value);

      // Extract question reveal state
      const revealRef = roundSnapshot.children?.questionReveal as
        | AnyActorRef
        | undefined;
      if (revealRef) {
        const revealSnapshot = revealRef.getSnapshot();
        revealContext = {
          currentWordIndex: revealSnapshot.context?.currentWordIndex ?? -1,
          words: revealSnapshot.context?.words ?? [],
        };
      }
    }

    const msg: ServerMessage = {
      type: "sync",
      game: this.game,
      gameState,
      roundState,
      revealContext,
    };

    const serialized = JSON.stringify(msg);
    this.room.broadcast(serialized);
  }
}
