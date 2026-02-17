/**
 * Tracks which connection IDs belong to which user (one user, multiple tabs).
 * Single source of truth for connection IDs; not stored on game.users.
 */

import type { Game } from "../src/shared";

export class ConnectionTracker {
  private userConnectionIds = new Map<string, Set<string>>();

  add(userId: string, connectionId: string): void {
    let set = this.userConnectionIds.get(userId);
    if (!set) {
      set = new Set();
      this.userConnectionIds.set(userId, set);
    }
    set.add(connectionId);
  }

  remove(userId: string, connectionId: string): void {
    const set = this.userConnectionIds.get(userId);
    if (!set) return;
    set.delete(connectionId);
    if (set.size === 0) this.userConnectionIds.delete(userId);
  }

  getConnectionIds(userId: string): string[] {
    return Array.from(this.userConnectionIds.get(userId) ?? []);
  }

  /** Build a copy of the game with connectionIds set from this tracker (for sync payload only). */
  getGameWithConnectionIds(game: Game): Game {
    return {
      ...game,
      users: game.users.map((u) => ({
        ...u,
        connectionIds: this.getConnectionIds(u.id),
      })),
    };
  }
}
