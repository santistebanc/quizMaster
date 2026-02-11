import type * as Party from "partykit/server";
import { processEvent, getStateTimeout, initialGame } from "../src/shared";
import type { Game, User } from "../src/shared";
import { toUserKind, isAdminType, isConnectionUserType } from "../src/shared";
import { isClientMessage, serverMsg, sendableMsg } from "../src/shared";

// ── Connection State Helper ─────────────────────────

interface ConnectionState {
  userId?: string;
}

function getConnectionState(state: unknown): ConnectionState | null {
  if (state === null) return null;
  if (typeof state !== "object") return null;
  const o = state as Record<string, unknown>;
  if (!("userId" in o)) return {};
  return typeof o.userId === "string" ? { userId: o.userId } : {};
}

// ── Server Implementation ───────────────────────────

export default class QuizServer implements Party.Server {
  game: Game;
  private stateTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(readonly room: Party.Room) {
    this.game = structuredClone(initialGame);
    this.game.roomId = room.id;
  }

  onConnect(connection: Party.Connection, ctx: Party.ConnectionContext) {
    const url = new URL(ctx.request.url);
    const name = url.searchParams.get("name") || "Anonymous";
    const userTypeRaw = url.searchParams.get("userType");
    const deviceId = url.searchParams.get("deviceId");

    if (!userTypeRaw || !isConnectionUserType(userTypeRaw)) {
      connection.send(sendableMsg(serverMsg.error("Invalid userType. Must be screen, player, or admin.")));
      return;
    }

    const userType = userTypeRaw;
    const userId = deviceId || connection.id;
    const storedType = toUserKind(userType);
    const adminParam = url.searchParams.get("admin");
    const isAdmin =
      adminParam === "1" || adminParam === "true" || isAdminType(userType);

    const existingUser = this.game.users.find((u) => u.id === userId);
    if (existingUser) {
      existingUser.name = name;
      existingUser.type = storedType;
      existingUser.isAdmin = isAdmin;
    } else {
      const user: User = {
        id: userId,
        type: storedType,
        isAdmin,
        name,
      };
      this.game.users = [...this.game.users, user];
    }

    connection.setState({ userId, userType });
    connection.send(sendableMsg(serverMsg.welcome(userId)));
    this.afterStateChange();
  }

  onMessage(message: string) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(message);
    } catch {
      return;
    }
    if (!isClientMessage(parsed) || !parsed.event) return;

    this.clearStateTimer();
    const event = parsed.event as { type: string; userId?: string };
    processEvent(this.game, parsed.event);
    if (event.type === "userKick" && typeof event.userId === "string") {
      for (const conn of this.room.getConnections()) {
        const state = getConnectionState(conn.state);
        if (state?.userId === event.userId) {
          conn.close();
        }
      }
    }
    this.afterStateChange();
  }

  onClose(connection: Party.Connection) {
    const state = getConnectionState(connection.state);
    const userId = state?.userId;
    if (!userId) return;

    const hasOtherConnection = [...this.room.getConnections()].some(
      (c) => c.id !== connection.id && getConnectionState(c.state)?.userId === userId
    );

    if (!hasOtherConnection) {
      this.game.users = this.game.users.filter((u) => u.id !== userId);
      this.broadcastState();
    }
  }

  broadcastState() {
    this.room.broadcast(sendableMsg(serverMsg.sync(this.game)));
  }

  private clearStateTimer() {
    if (this.stateTimer !== null) {
      clearTimeout(this.stateTimer);
      this.stateTimer = null;
    }
  }

  private scheduleStateTimer() {
    this.clearStateTimer();
    const next = getStateTimeout(this.game);
    if (!next) return;
    this.stateTimer = setTimeout(() => {
      this.stateTimer = null;
      processEvent(this.game, next.event);
      this.afterStateChange();
    }, next.ms);
  }

  private afterStateChange() {
    this.broadcastState();
    this.scheduleStateTimer();
  }
}
