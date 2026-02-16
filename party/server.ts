import type * as Party from "partykit/server";
import { processEvent, getStateTimeout, initialGame } from "../src/shared";
import type { Game, User, UserKind } from "../src/shared";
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

// ── Server-side user preferences (keyed by deviceId) ──

const USER_PREFS_PREFIX = "user:";

interface UserPrefs {
  name: string;
  isAdmin: boolean;
  type: UserKind;
}

// ── Server Implementation ───────────────────────────

export default class QuizServer implements Party.Server {
  game: Game;
  private stateTimer: ReturnType<typeof setTimeout> | null = null;
  /** userId -> set of connection.id; one user can have multiple connections (e.g. multiple tabs). */
  private userConnectionIds = new Map<string, Set<string>>();

  constructor(readonly room: Party.Room) {
    this.game = structuredClone(initialGame);
    this.game.roomId = room.id;
  }

  private addConnectionForUser(userId: string, connectionId: string): void {
    let set = this.userConnectionIds.get(userId);
    if (!set) {
      set = new Set();
      this.userConnectionIds.set(userId, set);
    }
    set.add(connectionId);
  }

  private removeConnectionForUser(userId: string, connectionId: string): void {
    const set = this.userConnectionIds.get(userId);
    if (!set) return;
    set.delete(connectionId);
    if (set.size === 0) this.userConnectionIds.delete(userId);
  }

  private userPrefsKey(deviceId: string): string {
    return USER_PREFS_PREFIX + deviceId;
  }

  private async loadUserPrefs(deviceId: string): Promise<UserPrefs | null> {
    const prefs = await this.room.storage.get<UserPrefs>(this.userPrefsKey(deviceId));
    return prefs ?? null;
  }

  private async saveUserPrefs(deviceId: string, user: User): Promise<void> {
    await this.room.storage.put(this.userPrefsKey(deviceId), {
      name: user.name,
      isAdmin: user.isAdmin,
      type: user.type,
    });
  }

  async onConnect(connection: Party.Connection, ctx: Party.ConnectionContext) {
    const url = new URL(ctx.request.url);
    const deviceId = url.searchParams.get("deviceId");
    const userId = deviceId || connection.id;

    const userTypeRaw = url.searchParams.get("userType");
    if (!userTypeRaw || !isConnectionUserType(userTypeRaw)) {
      connection.send(sendableMsg(serverMsg.error("Invalid userType. Must be screen, player, or admin.")));
      return;
    }

    // Connection params: when name is non-empty (form submit), they overwrite server storage
    const nameParam = url.searchParams.get("name")?.trim() ?? "";
    let name = nameParam;
    let storedType = toUserKind(userTypeRaw);
    const adminParam = url.searchParams.get("admin");
    let isAdmin = adminParam === "1" || adminParam === "true" || isAdminType(userTypeRaw);

    if (deviceId) {
      const stored = await this.loadUserPrefs(deviceId);
      if (name !== "") {
        // Form submit: use name and type from params; keep isAdmin from storage (not in join form)
        if (stored) {
          isAdmin = stored.isAdmin;
        }
      } else if (stored) {
        // Refresh/auto-join: use server-stored preferences
        name = stored.name;
        isAdmin = stored.isAdmin;
        storedType = stored.type;
      } else {
        name = "Anonymous";
      }
    } else {
      if (name === "") name = "Anonymous";
    }

    this.addConnectionForUser(userId, connection.id);
    const nextConnectionIds = Array.from(this.userConnectionIds.get(userId) ?? []);

    const existingUser = this.game.users.find((u) => u.id === userId);
    if (existingUser) {
      existingUser.name = name;
      existingUser.type = storedType;
      existingUser.isAdmin = isAdmin;
      existingUser.connectionIds = nextConnectionIds;
    } else {
      const user: User = {
        id: userId,
        type: storedType,
        isAdmin,
        name,
        connectionIds: nextConnectionIds,
        answers: [],
        extraPoints: 0,
      };
      this.game.users = [...this.game.users, user];
    }

    // Persist current user state so future connections use it
    const user = this.game.users.find((u) => u.id === userId);
    if (user && deviceId) {
      await this.saveUserPrefs(deviceId, user);
    }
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
    const event = parsed.event as { type: string; userId?: string };
    processEvent(this.game, parsed.event);

    // Persist name/isAdmin to server storage when user updates them
    if (
      (event.type === "userSetName" || event.type === "userSetAdmin") &&
      typeof event.userId === "string"
    ) {
      const user = this.game.users.find((u) => u.id === event.userId);
      if (user) {
        await this.saveUserPrefs(event.userId, user);
      }
    }

    this.afterStateChange();
  }

  onClose(connection: Party.Connection) {
    const state = getConnectionState(connection.state);
    const userId = state?.userId;
    if (!userId) return;

    this.removeConnectionForUser(userId, connection.id);
    this.broadcastState();
  }

  broadcastState() {
    for (const u of this.game.users) {
      u.connectionIds = Array.from(this.userConnectionIds.get(u.id) ?? []);
    }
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
