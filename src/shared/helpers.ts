import { MACHINE } from "./machine";
import type {
    Game, State, GameEvent, EventType,
    ConnectionUserType, UserKind, ClientMessage, ServerMessage
} from "./types";

// ── Re-exports ──────────────────────────────────────
export { MACHINE };

// ── Constants ───────────────────────────────────────

/** Valid connection user types for validation. */
export const CONNECTION_USER_TYPES: readonly ConnectionUserType[] = ["screen", "player", "admin"] as const;

/** State constants for type-safe access. */
export const STATE: { [K in State]: K } = Object.fromEntries(
    (Object.keys(MACHINE) as State[]).map((k) => [k, k])
) as { [K in State]: K };

/** State -> Event mapping for admin panel usage. */
function deriveStateEvents(): Record<State, EventType[]> {
    const out = {} as Record<State, EventType[]>;
    for (const state of Object.keys(MACHINE) as State[]) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const handlers = (MACHINE as any)[state];
        out[state] = handlers ? (Object.keys(handlers).filter(k => k !== "_tags" && k !== "_timeout") as EventType[]) : [];
    }
    return out;
}

export const STATE_EVENTS = deriveStateEvents();

/** Get admin-only event types for a state (events whose name starts with $). */
export function getAdminEventsForState(state: State): string[] {
    const allEvents = STATE_EVENTS[state] ?? [];
    return allEvents.filter((evt) => evt.startsWith("$"));
}

/** Whether the admin panel should be visible (admin user + game + has admin events). */
export function isAdminPanelVisible(game: Game | null, isAdmin: boolean): boolean {
    if (!isAdmin || !game) return false;
    return getAdminEventsForState(game.state).length > 0;
}

// ── Type Guards & Converters ────────────────────────

/** Convert connection-time type to stored type (admin → player). */
export function toUserKind(connectionType: ConnectionUserType): UserKind {
    return connectionType === "admin" ? "player" : connectionType;
}

/** Check if connection-time type represents an admin. */
export function isAdminType(connectionType: ConnectionUserType): boolean {
    return connectionType === "admin";
}

/** Type guard: check if a string is a valid ConnectionUserType. */
export function isConnectionUserType(s: string): s is ConnectionUserType {
    return (CONNECTION_USER_TYPES as readonly string[]).includes(s);
}

// ── Protocol Helpers ────────────────────────────────

/** Type guard: check if unknown value is a valid ClientMessage. */
export function isClientMessage(v: unknown): v is ClientMessage {
    return (
        v !== null &&
        typeof v === "object" &&
        "type" in v &&
        (v as ClientMessage).type === "event" &&
        "event" in v
    );
}

/** Typed constructors for ServerMessage (avoids verbose object literals). */
export const serverMsg = {
    welcome: (userId: string): ServerMessage => ({ type: "welcome", userId }),
    sync: (game: Game): ServerMessage => ({ type: "sync", game }),
    error: (message: string): ServerMessage => ({ type: "error", message }),
} as const;

/** Serialize a ServerMessage to JSON string. */
export function sendableMsg(msg: ServerMessage): string {
    return JSON.stringify(msg);
}

// ── State timeout (for server-side auto-transitions) ───

/**
 * If the current state has a timeout, returns the event to fire and delay in ms.
 * Used by the server to schedule automatic state transitions.
 */
export function getStateTimeout(game: Game): { event: GameEvent; ms: number } | null {
    const state = game.state as State;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const node = (MACHINE as any)[state];
    if (!node?._timeout) return null;
    const { eventType, getMs } = node._timeout;
    const ms = getMs(game);
    if (typeof ms !== "number" || ms <= 0) return null;
    return { event: { type: eventType } as GameEvent, ms };
}

// ── Event Processing ────────────────────────────────

/**
 * Process any game event.
 * Mutates game in place. Routes to the appropriate handler.
 */
export function processEvent(game: Game, event: GameEvent): void {
    const state = game.state as State;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handlers = MACHINE[state] as any;

    if (!handlers) return;

    const entry = handlers[event.type];
    if (!entry) return;

    // Run the handler
    entry(game, event);
}
