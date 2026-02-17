/**
 * Server-side game state helpers: upsert user in game.users.
 */

import type { Game, User } from "../src/shared";
import type { UserPrefs } from "./userPrefs";

/** Ensure a user exists in game.users with the given prefs; return the user. Connection IDs come from the connection tracker when building the sync payload. */
export function ensureUser(game: Game, userId: string, prefs: UserPrefs): User {
  const existing = game.users.find((u) => u.id === userId);
  if (existing) {
    existing.name = prefs.name;
    existing.type = prefs.type;
    existing.isAdmin = prefs.isAdmin;
    return existing;
  }
  const user: User = {
    id: userId,
    type: prefs.type,
    isAdmin: prefs.isAdmin,
    name: prefs.name,
    answers: [],
    extraPoints: 0,
  };
  game.users = [...game.users, user];
  return user;
}
