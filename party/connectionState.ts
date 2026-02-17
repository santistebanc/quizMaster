/**
 * Parses connection state from Party.Connection.state.
 * Used to recover userId when handling onClose or onMessage.
 */

export interface ConnectionState {
  userId?: string;
}

export function getConnectionState(state: unknown): ConnectionState | null {
  if (state === null) return null;
  if (typeof state !== "object") return null;
  const o = state as Record<string, unknown>;
  if (!("userId" in o)) return {};
  return typeof o.userId === "string" ? { userId: o.userId } : {};
}
