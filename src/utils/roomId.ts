/** Normalize room ID: uppercase, alphanumeric only, max length. */
export function normalizeRoomId(value: string, maxLength = 12): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, maxLength) || "";
}
