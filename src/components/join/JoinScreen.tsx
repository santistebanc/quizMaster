import { useState } from "react";
import { useGame } from "../../GameContext";
import "./JoinScreen.css";

export function JoinScreen() {
  const { join } = useGame();
  const [roomId, setRoomId] = useState(
    () => localStorage.getItem("snapquiz_roomId") || "quiz-room"
  );
  const [name, setName] = useState(
    () => localStorage.getItem("snapquiz_name") || ""
  );
  const [userType, setUserType] = useState<"player" | "screen" | "admin">(
    () =>
      (localStorage.getItem("snapquiz_userType") as
        | "player"
        | "screen"
        | "admin") || "player"
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomId.trim() || !name.trim()) return;
    localStorage.setItem("snapquiz_roomId", roomId.trim());
    localStorage.setItem("snapquiz_name", name.trim());
    localStorage.setItem("snapquiz_userType", userType);
    join(roomId.trim(), name.trim(), userType);
  };

  return (
    <div className="join-screen">
      <h1 className="join-title">SnapQuiz</h1>
      <p className="join-subtitle">Multiplayer Quiz Game</p>
      <form className="join-form" onSubmit={handleSubmit}>
        <label className="join-label">
          Room ID
          <input
            className="join-input"
            type="text"
            value={roomId}
            onChange={(e) => setRoomId(e.target.value)}
            placeholder="Enter room ID..."
          />
        </label>
        <label className="join-label">
          Your Name
          <input
            className="join-input"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name..."
            autoFocus
          />
        </label>
        <fieldset className="join-fieldset">
          <legend className="join-legend">Join as</legend>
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
