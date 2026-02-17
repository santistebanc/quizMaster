import { useContext, useState, type ReactNode } from "react";
import {
  GameContext,
  DEFAULT_VALUE,
  getRoleFlags,
  type JoinInfo,
  type JoinContextValue,
  type RoomContextValue,
} from "./GameContext";
import { getCurrentUser } from "./shared";
import { usePartyConnection } from "./hooks/usePartyConnection";
import { useGameProvider } from "./hooks/useGameProvider";

/** Provides connection + game + room UI state. Used by RoomPage when we have joinInfo for the room. */
export function ConnectedProvider({
  joinInfo,
  children,
}: {
  joinInfo: JoinInfo;
  children: ReactNode;
}) {
  const { roomId, name, userType } = joinInfo;
  const parent = useContext(GameContext);
  const [showSettings, setShowSettings] = useState(false);
  const { connected, reconnecting, userId, game, sendEvent, disconnect } = usePartyConnection({
    roomId,
    name,
    userType,
    isAdmin: userType === "admin",
    onDisconnect: parent.onDisconnect ?? (() => {}),
    onServerError: parent.onServerError ?? (() => {}),
  });

  const { isScreen, isPlayer, isPrivileged } = getRoleFlags(userType);
  const myUser = getCurrentUser(game, userId);
  const isAdmin = myUser?.isAdmin ?? (userType === "admin");

  const roomScope: RoomContextValue = {
    connected,
    reconnecting,
    userId,
    userType,
    game,
    joinInfo,
    sendEvent,
    disconnect,
    isAdmin,
    isScreen,
    isPlayer,
    isPrivileged,
    showSettings,
    setShowSettings,
  };

  return (
    <GameContext.Provider value={{ ...parent, ...roomScope }}>
      {children}
    </GameContext.Provider>
  );
}

/** Root: all state up until joining a room (join intent, joinError, join, clearJoinError). */
export function AppProvider({ children }: { children: ReactNode }) {
  const { joinInfo, joinError, join, handleDisconnect, handleServerError, clearJoinError } =
    useGameProvider();

  const joinScope: JoinContextValue = {
    joinInfo,
    joinError,
    clearJoinError,
    join,
    onDisconnect: handleDisconnect,
    onServerError: handleServerError,
  };

  return (
    <GameContext.Provider value={{ ...DEFAULT_VALUE, ...joinScope }}>
      {children}
    </GameContext.Provider>
  );
}
