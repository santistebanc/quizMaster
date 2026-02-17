import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { STORAGE_KEYS } from "../utils/localStorage";
import { useGame } from "../GameContext";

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
  const stored = localStorage.getItem(STORAGE_KEYS.ROOM_ID);
  if (stored) return stored;
  return generateRandomRoomId();
}

function getStoredName(): string {
  return localStorage.getItem(STORAGE_KEYS.NAME) || "";
}

export interface UseJoinFormResult {
  roomId: string;
  setRoomId: (value: string) => void;
  name: string;
  setName: (value: string) => void;
  handleSubmit: (e: React.FormEvent, role?: JoinRole) => void;
  handleJoinAsScreen: () => void;
  canSubmit: boolean;
}

export function useJoinForm(): UseJoinFormResult {
  const navigate = useNavigate();
  const { join } = useGame();
  const [roomId, setRoomId] = useState(getStoredRoomId);
  const [name, setName] = useState(getStoredName);

  const doJoin = useCallback(
    (trimmedRoom: string, nameToSend: string, role: JoinRole) => {
      localStorage.setItem(STORAGE_KEYS.ROOM_ID, trimmedRoom);
      localStorage.setItem(STORAGE_KEYS.NAME, nameToSend);
      join(trimmedRoom, nameToSend, role);
      navigate(`/${trimmedRoom}`, { replace: true });
    },
    [join, navigate]
  );

  const submitWithRole = useCallback(
    (role: JoinRole) => {
      const trimmedRoom = roomId.trim();
      if (!trimmedRoom) return;
      const nameToSend = name.trim();
      if (!nameToSend) return;
      doJoin(trimmedRoom, nameToSend, role);
    },
    [roomId, name, doJoin]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent, role: JoinRole = "player") => {
      e.preventDefault();
      submitWithRole(role);
    },
    [submitWithRole]
  );

  const handleJoinAsScreen = useCallback(
    () => submitWithRole("screen"),
    [submitWithRole]
  );

  const canSubmit = Boolean(name.trim());

  return {
    roomId,
    setRoomId,
    name,
    setName,
    handleSubmit,
    handleJoinAsScreen,
    canSubmit,
  };
}
