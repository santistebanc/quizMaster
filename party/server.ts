import type * as Party from "partykit/server";
import { processEvent } from "../src/shared/processEvent";
import { initialGame } from "../src/shared/mockData";
import type { Game, User } from "../src/shared/types";
import type { ClientMessage, ServerMessage } from "../src/shared/protocol";

export default class QuizServer implements Party.Server {
  game: Game;

  constructor(readonly room: Party.Room) {
    this.game = structuredClone(initialGame);
    this.game.roomId = room.id;
  }

  onConnect(connection: Party.Connection, ctx: Party.ConnectionContext) {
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

    const userId = deviceId || connection.id;

    const existingUser = this.game.users.find((u) => u.id === userId);
    if (existingUser) {
      existingUser.name = name;
      existingUser.type = userType === "admin" ? "player" : userType;
      existingUser.isAdmin = userType === "admin";
    } else {
      const user: User = {
        id: userId,
        type: userType === "admin" ? "player" : userType,
        isAdmin: userType === "admin",
        name,
      };
      this.game.users = [...this.game.users, user];
    }

    connection.setState({ userId, userType });

    connection.send(
      JSON.stringify({
        type: "welcome",
        userId,
      } satisfies ServerMessage)
    );

    this.broadcastState();
  }

  onMessage(message: string) {
    let parsed: ClientMessage;
    try {
      parsed = JSON.parse(message as string) as ClientMessage;
    } catch {
      return;
    }

    if (parsed.type !== "event") return;

    processEvent(this.game, parsed.event);
    this.broadcastState();
  }

  onClose(connection: Party.Connection) {
    const state = connection.state as { userId?: string } | null;
    const userId = state?.userId;
    if (!userId) return;

    const hasOtherConnection = [...this.room.getConnections()].some(
      (c) =>
        c.id !== connection.id &&
        (c.state as { userId?: string } | null)?.userId === userId
    );

    if (!hasOtherConnection) {
      this.game.users = this.game.users.filter((u) => u.id !== userId);
      this.broadcastState();
    }
  }

  broadcastState() {
    const msg: ServerMessage = {
      type: "sync",
      game: this.game,
    };
    this.room.broadcast(JSON.stringify(msg));
  }
}
