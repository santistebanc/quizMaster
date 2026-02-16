import { useState, useCallback } from "react";
import type { ConnectionUserType } from "../shared";

const ROOM_KEY = "quizmaster_roomId";
const NAME_KEY = "quizmaster_name";
const USER_TYPE_KEY = "quizmaster_userType";

const ROOM_ID_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export type JoinRole = "player" | "screen";

function generateRandomRoomId(): string {
  let s = "";
  for (let i = 0; i < 4; i++) {
    s += ROOM_ID_CHARS[Math.floor(Math.random() * ROOM_ID_CHARS.length)];
  }
  return s;
}

function getStoredRoomId(): string {
  const stored = localStorage.getItem(ROOM_KEY);
  if (stored) return stored;
  return generateRandomRoomId();
}

function getStoredName(): string {
  return localStorage.getItem(NAME_KEY) || "";
}

function getStoredRole(): JoinRole {
  const stored = localStorage.getItem(USER_TYPE_KEY) as ConnectionUserType | null;
  if (stored === "screen") return "screen";
  return "player";
}

/** Derive connection user type from role for the join API. */
function toConnectionUserType(role: JoinRole): ConnectionUserType {
  return role;
}

export interface UseJoinFormOptions {
  initialRoomId?: string;
  onJoinSuccess?: (roomId: string) => void;
}

export interface UseJoinFormResult {
  roomId: string;
  setRoomId: (value: string) => void;
  name: string;
  setName: (value: string) => void;
  role: JoinRole;
  setRole: (value: JoinRole) => void;
  handleSubmit: (
    e: React.FormEvent,
    join: (roomId: string, name: string, userType: string, isAdmin: boolean) => void
  ) => void;
  canSubmit: boolean;
}

export function useJoinForm(options: UseJoinFormOptions = {}): UseJoinFormResult {
  const { initialRoomId, onJoinSuccess } = options;
  const [roomId, setRoomId] = useState(
    () => (initialRoomId != null && initialRoomId !== "" ? initialRoomId : getStoredRoomId())
  );
  const [name, setName] = useState(getStoredName);
  const [role, setRole] = useState<JoinRole>(getStoredRole);

  const handleSubmit = useCallback(
    (
      e: React.FormEvent,
      join: (roomId: string, name: string, userType: string, isAdmin: boolean) => void
    ) => {
      e.preventDefault();
      const trimmedRoom = roomId.trim();
      if (!trimmedRoom) return;
      const userType = toConnectionUserType(role);
      const nameToSend = name.trim();
      if (!nameToSend) return;
      localStorage.setItem(ROOM_KEY, trimmedRoom);
      localStorage.setItem(NAME_KEY, nameToSend);
      localStorage.setItem(USER_TYPE_KEY, userType);
      join(trimmedRoom, nameToSend, userType, false);
      onJoinSuccess?.(trimmedRoom);
    },
    [roomId, name, role, onJoinSuccess]
  );

  const canSubmit = Boolean(name.trim());

  return {
    roomId,
    setRoomId,
    name,
    setName,
    role,
    setRole,
    handleSubmit,
    canSubmit,
  };
}
