import type { ReactNode } from "react";
import { GameContext, DEFAULT_VALUE, getRoleFlags, type UserType } from "./GameContext";
import { getCurrentUser } from "./shared";
import { usePartyConnection } from "./hooks/usePartyConnection";
import { useGameProvider } from "./hooks/useGameProvider";

function ConnectedProvider({
  roomId,
  name,
  userType,
  isAdmin: isAdminParam,
  joinInfo,
  children,
  onDisconnect,
}: {
  roomId: string;
  name: string;
  userType: UserType;
  isAdmin: boolean;
  joinInfo: { roomId: string; name: string; userType: UserType; isAdmin: boolean };
  children: ReactNode;
  onDisconnect: () => void;
}) {
  const { connected, userId, game, sendEvent, disconnect } = usePartyConnection({
    roomId,
    name,
    userType,
    isAdmin: isAdminParam,
    onDisconnect,
  });

  const roleFlags = getRoleFlags(userType);
  const myUser = getCurrentUser(game, userId);
  const isAdmin = myUser?.isAdmin ?? roleFlags.isAdmin;

  const value = {
    ...DEFAULT_VALUE,
    connected,
    userId,
    userType,
    game,
    joinInfo,
    sendEvent,
    disconnect,
    ...roleFlags,
    isAdmin,
  };

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function GameProvider({ children }: { children: ReactNode }) {
  const { joinInfo, join, handleDisconnect } = useGameProvider();

  if (joinInfo) {
    return (
      <ConnectedProvider
        key={`${joinInfo.roomId}-${joinInfo.name}`}
        roomId={joinInfo.roomId}
        name={joinInfo.name}
        userType={joinInfo.userType}
        isAdmin={joinInfo.isAdmin}
        joinInfo={joinInfo}
        onDisconnect={handleDisconnect}
      >
        {children}
      </ConnectedProvider>
    );
  }

  return (
    <GameContext.Provider value={{ ...DEFAULT_VALUE, join, joinInfo: null }}>
      {children}
    </GameContext.Provider>
  );
}
