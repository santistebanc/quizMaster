import { useState, useCallback, useMemo, useRef } from "react";
import usePartySocket from "partysocket/react";
import type { Game, ServerMessage, ClientMessage } from "../shared";
import type { UserType } from "../GameContext";

/** localStorage key for the client-generated device id (stable across rooms and reconnects). */
const DEVICE_ID_KEY = "quizmaster_device_id";

/** Client-generated id so the same device keeps the same identity in every room; never overwritten by server. */
function getOrCreateDeviceId(): string {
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
  /** Called when server sends an error (e.g. invalid userType). Client should show error and clear join state. */
  onServerError?: (message: string) => void;
}

export interface UsePartyConnectionResult {
  connected: boolean;
  /** True when we had welcome and then lost connection (PartySocket will auto-reconnect). */
  reconnecting: boolean;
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
  onServerError,
}: UsePartyConnectionParams): UsePartyConnectionResult {
  const [connected, setConnected] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [game, setGame] = useState<Game | null>(null);
  const userRequestedDisconnectRef = useRef(false);
  const hadWelcomeRef = useRef(false);

  const partyHost =
    typeof import.meta.env.VITE_PARTYKIT_HOST === "string" && import.meta.env.VITE_PARTYKIT_HOST
      ? import.meta.env.VITE_PARTYKIT_HOST
      : "localhost:1999";

  const deviceId = getOrCreateDeviceId();
  /** Unique per tab so each connection gets messages; server identifies user via query.deviceId. */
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
      if (userRequestedDisconnectRef.current) {
        userRequestedDisconnectRef.current = false;
        onDisconnect();
      }
    },
    onMessage(evt: MessageEvent) {
      const msg = JSON.parse(evt.data) as ServerMessage;
      if (msg.type === "welcome") {
        hadWelcomeRef.current = true;
        setUserId(msg.userId);
      } else if (msg.type === "sync") {
        setGame(msg.game);
      } else if (msg.type === "error") {
        onServerError?.(msg.message);
        ws.close();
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
    userRequestedDisconnectRef.current = true;
    ws.close();
    /** Clear join state immediately so we leave the room in the UI; don't wait for onClose. */
    onDisconnect();
  }, [ws, onDisconnect]);

  const reconnecting = hadWelcomeRef.current && !connected;

  return {
    connected,
    reconnecting,
    userId,
    game,
    sendEvent,
    disconnect,
  };
}
