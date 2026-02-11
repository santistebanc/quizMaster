import { useState } from "react";
import { useGame } from "../../GameContext";
import type { ConnectionUserType } from "../../shared";
import "./JoinScreen.css";

export function JoinScreen() {
  const { join } = useGame();
  const [roomId, setRoomId] = useState(
    () => localStorage.getItem("quizmaster_roomId") || "quiz-room"
  );
  const [name, setName] = useState(
    () => localStorage.getItem("quizmaster_name") || ""
  );
  const [userType, setUserType] = useState<ConnectionUserType>(
    () =>
      (localStorage.getItem("quizmaster_userType") as ConnectionUserType) ||
      "player"
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId.trim() || !name.trim()) return;
    localStorage.setItem("quizmaster_roomId", roomId.trim());
    localStorage.setItem("quizmaster_name", name.trim());
    localStorage.setItem("quizmaster_userType", userType);
    join(roomId.trim(), name.trim(), userType);
  };

  return (
    <div className="join-screen">
      <p className="join-subtitle">Multiplayer Quiz Game</p>
      <form className="join-form" onSubmit={handleSubmit}>
        <label className="join-label">
          <input
            className="join-input"
            type="text"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="Enter room ID..."
            aria-label="Room ID"
          />
        </label>
        <label className="join-label">
          <input
            className="join-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name..."
            autoFocus
            aria-label="Your name"
          />
        </label>
        <fieldset className="join-fieldset">
          <label className="join-radio">
            <input
              type="radio"
              name="userType"
              value="player"
              checked={userType === "player"}
              onChange={() => setUserType("player")}
            />
            Player
          </label>
          <label className="join-radio">
            <input
              type="radio"
              name="userType"
              value="admin"
              checked={userType === "admin"}
              onChange={() => setUserType("admin")}
            />
            Admin (Player + Controls)
          </label>
          <label className="join-radio">
            <input
              type="radio"
              name="userType"
              value="screen"
              checked={userType === "screen"}
              onChange={() => setUserType("screen")}
            />
            Screen (Display Only + Controls)
          </label>
        </fieldset>
        <button className="join-btn" type="submit" disabled={!name.trim()}>
          Join Room
        </button>
      </form>
    </div>
  );
}
