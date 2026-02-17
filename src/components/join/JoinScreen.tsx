import { useJoinForm } from "../../hooks/useJoinForm";
import { useEditableText } from "../../hooks/useEditableText";
import { useGame } from "../../GameContext";
import { normalizeRoomId } from "../../utils/roomId";
import "./JoinScreen.css";

const ROOM_ID_MAX = 12;
const NAME_MAX = 20;

export function JoinScreen() {
  const { joinError, clearJoinError } = useGame();
  const {
    roomId,
    setRoomId,
    name,
    setName,
    handleSubmit,
    handleJoinAsScreen,
    canSubmit,
  } = useJoinForm();

  const roomEdit = useEditableText({
    value: roomId,
    onCommit: (v) => setRoomId(v || roomId),
    normalizeOnCommit: (v) => normalizeRoomId(v, ROOM_ID_MAX),
    normalizeOnChange: (v) => normalizeRoomId(v, ROOM_ID_MAX),
    maxLength: ROOM_ID_MAX,
  });

  return (
    <div className="join-screen">
      {joinError && (
        <div className="join-error" role="alert">
          <span>{joinError}</span>
          <button
            type="button"
            className="join-error-dismiss"
            onClick={clearJoinError}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}
      <form className="join-form" onSubmit={handleSubmit}>
        <div className="join-room-box-wrap">
          <p className="join-room-label">ROOM</p>
          {roomEdit.isEditing ? (
            <input
              ref={roomEdit.inputRef}
              type="text"
              className="join-room-input"
              value={roomEdit.tempValue}
              onBlur={roomEdit.commit}
              onKeyDown={roomEdit.handleKeyDown}
              onChange={(e) => roomEdit.setTempValue(e.target.value)}
              maxLength={ROOM_ID_MAX}
              aria-label="Room ID"
            />
          ) : (
            <button
              type="button"
              className="join-room-box"
              onClick={roomEdit.startEditing}
              aria-label="Room ID (click to edit)"
            >
              {roomEdit.displayValue || "—"}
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
          onClick={handleJoinAsScreen}
          disabled={!canSubmit}
          aria-label="Join as screen"
        >
          Join as Screen
        </button>
      </form>
    </div>
  );
}
