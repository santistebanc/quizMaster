/**
 * LocalStorage keys and helpers for join form autofill.
 * Server is source of truth for name/isAdmin/type (keyed by deviceId);
 * we only persist name (and roomId/userType) for form convenience.
 */

export const STORAGE_KEYS = {
  ROOM_ID: "quizmaster_roomId",
  NAME: "quizmaster_name",
  USER_TYPE: "quizmaster_userType",
} as const;

export function updateStoredName(name: string): void {
  localStorage.setItem(STORAGE_KEYS.NAME, name);
}
