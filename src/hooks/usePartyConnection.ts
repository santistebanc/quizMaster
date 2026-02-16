import { useState, useCallback, useMemo } from "react";
import usePartySocket from "partysocket/react";
import type { Game, ServerMessage, ClientMessage } from "../shared";
import type { UserType } from "../GameContext";

/** localStorage key for the persistent user id (sent to server as deviceId). */
const DEVICE_ID_KEY = "quizmaster_device_id";

/**
 * User id: a randomly generated string, persisted in localStorage as deviceId.
 * Same id is reused on reconnect so the server recognizes the user.
 */
function getOrCreateUserId(): string {
  let id = localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export interface UsePartyConnectionParams {
  roomId: string;
  name: string;
  userType: UserType;
  isAdmin: boolean;
  onDisconnect: () => void;
}

export interface UsePartyConnectionResult {
  connected: boolean;
  userId: string | null;
  game: Game | null;
  sendEvent: (event: ClientMessage["event"]) => void;
  disconnect: () => void;
}

export function usePartyConnection({
  roomId,
  name,
  userType,
  isAdmin,
  onDisconnect,
}: UsePartyConnectionParams): UsePartyConnectionResult {
  const [connected, setConnected] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [game, setGame] = useState<Game | null>(null);

  const partyHost =
    typeof import.meta.env.VITE_PARTYKIT_HOST === "string" && import.meta.env.VITE_PARTYKIT_HOST
      ? import.meta.env.VITE_PARTYKIT_HOST
      : "localhost:1999";

  const deviceId = getOrCreateUserId();
  /** Unique per tab so each connection gets messages; server still identifies user via query.deviceId. */
  const connectionId = useMemo(() => crypto.randomUUID(), []);
  const ws = usePartySocket({
    host: partyHost,
    room: roomId,
    id: connectionId,
    query: {
      name,
      userType,
      deviceId,
      ...(isAdmin ? { admin: "1" } : {}),
    },
    onOpen() {
      setConnected(true);
    },
    onClose() {
      setConnected(false);
      onDisconnect();
    },
    onMessage(evt: MessageEvent) {
      const msg = JSON.parse(evt.data) as ServerMessage;
      if (msg.type === "welcome") {
        setUserId(msg.userId);
      } else if (msg.type === "sync") {
        console.log("[QuizMaster] game state", msg.game);
        setGame(msg.game);
      } else if (msg.type === "error") {
        console.error("Server error:", msg.message);
      }
    },
  });

  const sendEvent = useCallback(
    (event: ClientMessage["event"]) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: "event", event } satisfies ClientMessage));
      }
    },
    [ws]
  );

  const disconnect = useCallback(() => {
    ws.close();
    onDisconnect();
  }, [ws, onDisconnect]);

  return {
    connected,
    userId,
    game,
    sendEvent,
    disconnect,
  };
}
