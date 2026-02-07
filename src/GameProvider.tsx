import { useState, useCallback, type ReactNode } from "react";
import usePartySocket from "partysocket/react";
import type { Game } from "./shared/types";
import type { ServerMessage, ClientMessage } from "./shared/protocol";
import {
  GameContext,
  DEFAULT_VALUE,
  getRoleFlags,
  type UserType,
} from "./GameContext";

// ── Stable Device ID ────────────────────────────────

function getDeviceId(): string {
  const KEY = "snapquiz_device_id";
  let id = localStorage.getItem(KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(KEY, id);
  }
  return id;
}

// ── Inner Provider (active connection) ──────────────

function ConnectedProvider({
  roomId,
  name,
  userType,
  children,
  onDisconnect,
}: {
  roomId: string;
  name: string;
  userType: UserType;
  children: ReactNode;
  onDisconnect: () => void;
}) {
  const [connected, setConnected] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [game, setGame] = useState<Game | null>(null);

  const ws = usePartySocket({
    host: "localhost:1999",
    room: roomId,
    id: getDeviceId(),
    query: { name, userType, deviceId: getDeviceId() },
    onOpen() {
      setConnected(true);
    },
    onClose() {
      setConnected(false);
    },
    onMessage(evt: MessageEvent) {
      const msg = JSON.parse(evt.data) as ServerMessage;
      if (msg.type === "welcome") {
        setUserId(msg.userId);
      } else if (msg.type === "sync") {
        setGame(msg.game);
      } else if (msg.type === "error") {
        console.error("Server error:", msg.message);
      }
    },
  });

  const sendEvent = useCallback(
    (event: ClientMessage["event"]) => {
      if (ws.readyState === WebSocket.OPEN) {
        ws.send(
          JSON.stringify({ type: "event", event } satisfies ClientMessage)
        );
      }
    },
    [ws]
  );

  const disconnect = useCallback(() => {
    ws.close();
    onDisconnect();
  }, [ws, onDisconnect]);

  const value = {
    ...DEFAULT_VALUE,
    connected,
    userId,
    userType,
    game,
    sendEvent,
    disconnect,
    ...getRoleFlags(userType),
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

// ── Outer Provider (manages join state) ─────────────

export function GameProvider({ children }: { children: ReactNode }) {
  const [joinInfo, setJoinInfo] = useState<{
    roomId: string;
    name: string;
    userType: UserType;
  } | null>(null);

  const join = useCallback(
    (roomId: string, name: string, userType: string) => {
      setJoinInfo({ roomId, name, userType: userType as UserType });
    },
    []
  );

  const handleDisconnect = useCallback(() => {
    setJoinInfo(null);
  }, []);

  if (joinInfo) {
    return (
      <ConnectedProvider
        key={`${joinInfo.roomId}-${joinInfo.name}`}
        roomId={joinInfo.roomId}
        name={joinInfo.name}
        userType={joinInfo.userType}
        onDisconnect={handleDisconnect}
      >
        {children}
      </ConnectedProvider>
    );
  }

  return (
    <GameContext.Provider value={{ ...DEFAULT_VALUE, join }}>
      {children}
    </GameContext.Provider>
  );
}
