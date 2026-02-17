/**
 * Server-side user preferences keyed by userId (name, isAdmin, type).
 * userId is server-assigned (from query deviceId or server-generated). Persisted so reconnects restore them.
 */

import type { User, UserKind } from "../src/shared";
import { toUserKind, isAdminType } from "../src/shared";

const USER_PREFS_PREFIX = "user:";

export interface UserPrefs {
  name: string;
  isAdmin: boolean;
  type: UserKind;
}

export interface StorageAdapter {
  get<T>(key: string): Promise<T | undefined>;
  put(key: string, value: unknown): Promise<void>;
}

export function userPrefsKey(deviceId: string): string {
  return USER_PREFS_PREFIX + deviceId;
}

export async function loadUserPrefs(
  storage: StorageAdapter,
  deviceId: string
): Promise<UserPrefs | null> {
  const prefs = await storage.get<UserPrefs>(userPrefsKey(deviceId));
  return prefs ?? null;
}

export async function saveUserPrefs(
  storage: StorageAdapter,
  deviceId: string,
  user: User
): Promise<void> {
  await storage.put(userPrefsKey(deviceId), {
    name: user.name,
    isAdmin: user.isAdmin,
    type: user.type,
  });
}

/** Resolve name, type, isAdmin from query params and optional stored prefs (for onConnect). */
export async function resolveJoinParams(
  storage: StorageAdapter,
  deviceId: string | null,
  nameParam: string,
  userTypeRaw: string,
  adminParam: string | null
): Promise<{ name: string; type: UserKind; isAdmin: boolean }> {
  const isAdminFromParam = adminParam === "1" || adminParam === "true" || isAdminType(userTypeRaw);
  let name = nameParam || "Anonymous";
  let type = toUserKind(userTypeRaw);
  let isAdmin = isAdminFromParam;

  if (deviceId) {
    const stored = await loadUserPrefs(storage, deviceId);
    if (nameParam !== "") {
      if (stored) isAdmin = stored.isAdmin;
    } else if (stored) {
      name = stored.name;
      isAdmin = stored.isAdmin;
      type = stored.type;
    }
  }

  return { name, type, isAdmin };
}

/** If event is userSetName or userSetAdmin, persist that user's prefs. */
export async function maybePersistPrefsAfterEvent(
  storage: StorageAdapter,
  game: { users: User[] },
  event: { type: string; userId?: string }
): Promise<void> {
  if (
    (event.type !== "userSetName" && event.type !== "userSetAdmin") ||
    typeof event.userId !== "string"
  )
    return;
  const user = game.users.find((u) => u.id === event.userId);
  if (user) await saveUserPrefs(storage, event.userId, user);
}
