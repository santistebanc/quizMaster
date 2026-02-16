import { useState, useRef, useEffect } from "react";
import { useGame } from "../../GameContext";
import { useJoinForm } from "../../hooks/useJoinForm";
import "./JoinScreen.css";

const ROOM_ID_MAX = 12;
const NAME_MAX = 20;

function normalizeRoomInput(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, ROOM_ID_MAX);
}

export interface JoinScreenProps {
  initialRoomId?: string;
  onJoinSuccess?: (roomId: string) => void;
}

export function JoinScreen({ initialRoomId, onJoinSuccess }: JoinScreenProps = {}) {
  const { join } = useGame();
  const {
    roomId,
    setRoomId,
    name,
    setName,
    handleSubmit,
    handleJoinAsScreen,
    canSubmit,
  } = useJoinForm({ initialRoomId, onJoinSuccess });

  const [isEditingRoom, setIsEditingRoom] = useState(false);
  const roomInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditingRoom) roomInputRef.current?.focus();
  }, [isEditingRoom]);

  const handleRoomBlur = () => {
    if (roomInputRef.current) {
      const next = normalizeRoomInput(roomInputRef.current.value);
      setRoomId(next || roomId);
    }
    setIsEditingRoom(false);
  };

  const handleRoomKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault();
      roomInputRef.current?.blur();
    }
  };

  return (
    <div className="join-screen">
      <form className="join-form" onSubmit={(e) => handleSubmit(e, join)}>
        <div className="join-room-box-wrap">
          <p className="join-room-label">ROOM</p>
          {isEditingRoom ? (
            <input
              ref={roomInputRef}
              type="text"
              className="join-room-input"
              value={roomId}
              onBlur={handleRoomBlur}
              onKeyDown={handleRoomKeyDown}
              onChange={(e) => setRoomId(normalizeRoomInput(e.target.value))}
              maxLength={ROOM_ID_MAX}
              aria-label="Room ID"
            />
          ) : (
            <button
              type="button"
              className="join-room-box"
              onClick={() => setIsEditingRoom(true)}
              aria-label="Room ID (click to edit)"
            >
              {roomId || "—"}
            </button>
          )}
        </div>

        <label className="join-label">
          <input
            className="join-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value.slice(0, NAME_MAX))}
            onFocus={(e) => e.target.select()}
            placeholder="Your name"
            maxLength={NAME_MAX}
            aria-label="Your name"
          />
        </label>

        <button className="join-btn" type="submit" disabled={!canSubmit}>
          Join Room
        </button>
        <button
          type="button"
          className="join-as-screen-link"
          onClick={() => handleJoinAsScreen(join)}
          disabled={!canSubmit}
          aria-label="Join as screen"
        >
          Join as Screen
        </button>
      </form>
    </div>
  );
}
