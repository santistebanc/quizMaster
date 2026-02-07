import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import usePartySocket from "partysocket/react";
import type { Game } from "./shared/types";
import type { ServerMessage, ClientMessage } from "./shared/protocol";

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

// ── User Type ───────────────────────────────────────

export type UserType = "screen" | "player" | "admin";

// ── Role Helpers ────────────────────────────────────

function getRoleFlags(userType: UserType | null) {
  const isAdmin = userType === "admin";
  const isScreen = userType === "screen";
  const isPlayer = userType === "player" || isAdmin;
  const isPrivileged = isAdmin || isScreen;
  return { isAdmin, isScreen, isPlayer, isPrivileged };
}

// ── Context Shape ───────────────────────────────────

export interface GameContextValue {
  connected: boolean;
  userId: string | null;
  userType: UserType | null;
  game: Game | null;
  gameState: string;
  roundState: string | null;
  revealContext: { currentWordIndex: number; words: string[] } | null;
  sendEvent: (event: ClientMessage["event"]) => void;
  join: (roomId: string, name: string, userType: string) => void;
  disconnect: () => void;
  isAdmin: boolean;
  isScreen: boolean;
  isPlayer: boolean;
  isPrivileged: boolean;
}

const NOOP = () => {};

const DEFAULT_VALUE: GameContextValue = {
  connected: false,
  userId: null,
  userType: null,
  game: null,
  gameState: "Lobby",
  roundState: null,
  revealContext: null,
  sendEvent: NOOP,
  join: NOOP,
  disconnect: NOOP,
  ...getRoleFlags(null),
};

const GameContext = createContext<GameContextValue>(DEFAULT_VALUE);

export function useGame(): GameContextValue {
  return useContext(GameContext);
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
  const [gameState, setGameState] = useState("Lobby");
  const [roundState, setRoundState] = useState<string | null>(null);
  const [revealContext, setRevealContext] = useState<{
    currentWordIndex: number;
    words: string[];
  } | null>(null);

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
        setGameState(msg.gameState);
        setRoundState(msg.roundState);
        setRevealContext(msg.revealContext);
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

  const value: GameContextValue = {
    ...DEFAULT_VALUE,
    connected,
    userId,
    userType,
    game,
    gameState,
    roundState,
    revealContext,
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
