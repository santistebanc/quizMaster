/**
 * LocalStorage keys and helpers for join form autofill.
 * Single source of truth for client-side persistence keys.
 * Server is source of truth for name/isAdmin/type (keyed by deviceId);
 * we only persist roomId and name for form convenience.
 */

export const STORAGE_KEYS = {
  ROOM_ID: "quizmaster_roomId",
  NAME: "quizmaster_name",
} as const;

export function updateStoredName(name: string): void {
  localStorage.setItem(STORAGE_KEYS.NAME, name);
}
