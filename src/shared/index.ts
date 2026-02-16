/**
 * Shared Module - All shared types, logic, and utilities.
 * 
 * Import from here:
 *   import { Game, processEvent, STATE, ... } from "./shared"
 */

// Core types and derived types
export * from "./types";

// Constants, type guards, and event processing
export * from "./helpers";

// Game logic (getters, mutations, helpers)
export * from "./gameLogic";
export { getWinners, hasAdminUsers } from "./gameLogic";

// Mock data and initial state
export { initialGame } from "./mockData";
