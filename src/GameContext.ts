import { createContext, useContext } from "react";
import type { Game, ClientMessage, ConnectionUserType } from "./shared";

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
  sendEvent: (event: ClientMessage["event"]) => void;
  join: (roomId: string, name: string, userType: string) => void;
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
  sendEvent: NOOP,
  join: NOOP,
  disconnect: NOOP,
  ...getRoleFlags(null),
};

export const GameContext = createContext<GameContextValue>(DEFAULT_VALUE);

export function useGame(): GameContextValue {
  return useContext(GameContext);
}
