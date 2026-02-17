import { useState, useCallback } from "react";
import type { UserType, JoinInfo } from "../GameContext";

export interface UseGameProviderResult {
  joinInfo: JoinInfo | null;
  joinError: string | null;
  join: (roomId: string, name: string, userType: string) => void;
  handleDisconnect: () => void;
  handleServerError: (message: string) => void;
  clearJoinError: () => void;
}

export function useGameProvider(): UseGameProviderResult {
  const [joinInfo, setJoinInfo] = useState<JoinInfo | null>(null);
  const [joinError, setJoinError] = useState<string | null>(null);

  const join = useCallback(
    (roomId: string, name: string, userType: string) => {
      setJoinError(null);
      setJoinInfo({ roomId, name, userType: userType as UserType });
    },
    []
  );

  const handleDisconnect = useCallback(() => {
    setJoinInfo(null);
    setJoinError(null);
  }, []);

  const handleServerError = useCallback((message: string) => {
    setJoinError(message);
    setJoinInfo(null);
  }, []);

  const clearJoinError = useCallback(() => {
    setJoinError(null);
  }, []);

  return {
    joinInfo,
    joinError,
    join,
    handleDisconnect,
    handleServerError,
    clearJoinError,
  };
}
