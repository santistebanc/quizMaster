import { createContext, useContext } from "react";
import type { Game, ClientMessage, ConnectionUserType } from "./shared";

export interface JoinInfo {
  roomId: string;
  name: string;
  userType: UserType;
  isAdmin: boolean;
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

export interface GameContextValue {
  connected: boolean;
  userId: string | null;
  userType: UserType | null;
  game: Game | null;
  /** Set when we have attempted or are attempting to join a room; null when disconnected / on join form. */
  joinInfo: JoinInfo | null;
  sendEvent: (event: ClientMessage["event"]) => void;
  join: (roomId: string, name: string, userType: string, isAdmin: boolean) => void;
  disconnect: () => void;
  isAdmin: boolean;
  isScreen: boolean;
  isPlayer: boolean;
  isPrivileged: boolean;
}

const NOOP = () => { };

export const DEFAULT_VALUE: GameContextValue = {
  connected: false,
  userId: null,
  userType: null,
  game: null,
  joinInfo: null,
  sendEvent: NOOP,
  join: NOOP,
  disconnect: NOOP,
  ...getRoleFlags(null),
};

export const GameContext = createContext<GameContextValue>(DEFAULT_VALUE);

export function useGame(): GameContextValue {
  return useContext(GameContext);
}
