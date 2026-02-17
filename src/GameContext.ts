import { createContext, useContext } from "react";
import type { Game, ClientMessage, ConnectionUserType } from "./shared";

export interface JoinInfo {
  roomId: string;
  name: string;
  userType: UserType;
}

// ── User Type ───────────────────────────────────────

/** Re-export for backward compatibility; prefer ConnectionUserType from shared. */
export type UserType = ConnectionUserType;

// ── Role Helpers ────────────────────────────────────

export function getRoleFlags(userType: UserType | null) {
  const isAdmin = userType === "admin";
  const isScreen = userType === "screen";
  const isPlayer = userType === "player" || isAdmin;
  const isPrivileged = isAdmin || isScreen;
  return { isAdmin, isScreen, isPlayer, isPrivileged };
}

// ── Context Shape ───────────────────────────────────

/**
 * Join scope: provided by AppProvider (root). All state up until joining a room
 * (join form, joinError, join intent). After joining successfully, the room view holds the rest.
 */
export interface JoinContextValue {
  joinInfo: JoinInfo | null;
  joinError: string | null;
  clearJoinError: () => void;
  join: (roomId: string, name: string, userType: string) => void;
  onDisconnect?: () => void;
  onServerError?: (message: string) => void;
}

/**
 * Room scope: provided when in a room (after joining successfully).
 * (connection, game, room UI). Only available when inside a room.
 */
export interface RoomContextValue {
  connected: boolean;
  userId: string | null;
  userType: UserType | null;
  game: Game | null;
  joinInfo: JoinInfo | null;
  sendEvent: (event: ClientMessage["event"]) => void;
  disconnect: () => void;
  isAdmin: boolean;
  isScreen: boolean;
  isPlayer: boolean;
  isPrivileged: boolean;
  reconnecting?: boolean;
  showSettings?: boolean;
  setShowSettings?: (show: boolean) => void;
}

/** Full value: join scope (root) + room scope (when in room). useGame() returns whichever is available. */
export type GameContextValue = JoinContextValue & RoomContextValue;

const NOOP = () => { };

export const DEFAULT_VALUE: GameContextValue = {
  connected: false,
  userId: null,
  userType: null,
  game: null,
  joinInfo: null,
  joinError: null,
  clearJoinError: NOOP,
  sendEvent: NOOP,
  join: NOOP,
  disconnect: NOOP,
  ...getRoleFlags(null),
};

export const GameContext = createContext<GameContextValue>(DEFAULT_VALUE);

export function useGame(): GameContextValue {
  return useContext(GameContext);
}
