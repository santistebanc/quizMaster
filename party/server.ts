import type * as Party from "partykit/server";
import { processEvent, getStateTimeout, initialGame } from "../src/shared";
import type { Game } from "../src/shared";
import { isConnectionUserType } from "../src/shared";
import { isClientMessage, serverMsg, sendableMsg } from "../src/shared";
import { getConnectionState } from "./connectionState";
import { ConnectionTracker } from "./connectionTracking";
import { ensureUser } from "./roomState";
import {
  resolveJoinParams,
  saveUserPrefs,
  maybePersistPrefsAfterEvent,
} from "./userPrefs";

export default class QuizServer implements Party.Server {
  game: Game;
  private stateTimer: ReturnType<typeof setTimeout> | null = null;
  private connectionTracker = new ConnectionTracker();

  constructor(readonly room: Party.Room) {
    this.game = structuredClone(initialGame);
    this.game.roomId = room.id;
  }

  async onConnect(connection: Party.Connection, ctx: Party.ConnectionContext) {
    const url = new URL(ctx.request.url);
    const deviceId = url.searchParams.get("deviceId") ?? null;
    /** Use client's deviceId when provided (client generates and keeps it stable across rooms); otherwise fallback for edge cases. */
    const userId = deviceId && deviceId.trim() !== "" ? deviceId : crypto.randomUUID();

    const userTypeRaw = url.searchParams.get("userType");
    if (!userTypeRaw || !isConnectionUserType(userTypeRaw)) {
      connection.send(
        sendableMsg(serverMsg.error("Invalid userType. Must be screen, player, or admin."))
      );
      connection.close();
      return;
    }

    const prefs = await resolveJoinParams(
      this.room.storage,
      deviceId,
      url.searchParams.get("name")?.trim() ?? "",
      userTypeRaw,
      url.searchParams.get("admin")
    );

    this.connectionTracker.add(userId, connection.id);
    const user = ensureUser(this.game, userId, prefs);

    await saveUserPrefs(this.room.storage, userId, user);

    connection.setState({ userId, userType: userTypeRaw });
    connection.send(sendableMsg(serverMsg.welcome(userId)));
    this.afterStateChange();
  }

  async onMessage(message: string) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(message);
    } catch {
      return;
    }
    if (!isClientMessage(parsed) || !parsed.event) return;

    this.clearStateTimer();
    processEvent(this.game, parsed.event);
    await maybePersistPrefsAfterEvent(this.room.storage, this.game, parsed.event as { type: string; userId?: string });
    this.afterStateChange();
  }

  onClose(connection: Party.Connection) {
    const userId = getConnectionState(connection.state)?.userId;
    if (!userId) return;
    this.connectionTracker.remove(userId, connection.id);
    this.broadcastState();
  }

  broadcastState() {
    const gameWithConnections = this.connectionTracker.getGameWithConnectionIds(this.game);
    this.room.broadcast(sendableMsg(serverMsg.sync(gameWithConnections)));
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
