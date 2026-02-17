import { useEffect, useRef } from "react";
import { useGame } from "../GameContext";
import { STORAGE_KEYS } from "../utils/localStorage";

export interface UseRoomPageStateResult {
  showConnecting: boolean;
}

/** Call from RoomPage so visiting /roomId auto-joins when stored room matches (and we’re not already joined to this room). */
export function useAutoJoin(roomId: string) {
  const { join, joinInfo } = useGame();
  const attempted = useRef(false);
  useEffect(() => {
    if (!roomId || attempted.current || joinInfo?.roomId === roomId) return;
    const stored = localStorage.getItem(STORAGE_KEYS.ROOM_ID);
    if (stored !== roomId) return;
    attempted.current = true;
    const storedName = localStorage.getItem(STORAGE_KEYS.NAME) ?? "";
    join(roomId, storedName, "player");
  }, [roomId, join, joinInfo?.roomId]);
}

export function useRoomPageState(): UseRoomPageStateResult {
  const { connected, userId } = useGame();
  const showConnecting = !(connected && userId);
  return { showConnecting };
}
