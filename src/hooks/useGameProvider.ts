import { useState, useCallback } from "react";
import type { UserType, JoinInfo } from "../GameContext";

export interface UseGameProviderResult {
  joinInfo: JoinInfo | null;
  join: (roomId: string, name: string, userType: string, isAdmin: boolean) => void;
  handleDisconnect: () => void;
}

export function useGameProvider(): UseGameProviderResult {
  const [joinInfo, setJoinInfo] = useState<JoinInfo | null>(null);

  const join = useCallback(
    (roomId: string, name: string, userType: string, isAdmin: boolean) => {
      setJoinInfo({ roomId, name, userType: userType as UserType, isAdmin });
    },
    []
  );

  const handleDisconnect = useCallback(() => {
    setJoinInfo(null);
  }, []);

  return {
    joinInfo,
    join,
    handleDisconnect,
  };
}
