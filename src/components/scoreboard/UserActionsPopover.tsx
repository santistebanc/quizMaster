import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { User } from "../../shared";
import type { ClientMessage } from "../../shared";

export interface UserActionsPopoverProps {
  player: User;
  totalPoints: number;
  sendEvent: (event: ClientMessage["event"]) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
}

function getPopoverStyle(anchor: HTMLElement): React.CSSProperties {
  const rect = anchor.getBoundingClientRect();
  const margin = 4;
  return {
    position: "fixed",
    top: rect.bottom + margin,
    right: window.innerWidth - rect.right,
    zIndex: 9999,
  };
}

export function UserActionsPopover({
  player,
  totalPoints,
  sendEvent,
  onClose,
  anchorRef,
}: UserActionsPopoverProps) {
  const popRef = useRef<HTMLDivElement>(null);
  const [style, setStyle] = useState<React.CSSProperties>(() =>
    anchorRef.current ? getPopoverStyle(anchorRef.current) : { position: "fixed" as const, zIndex: 9999 }
  );

  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!anchor) return;
    setStyle(getPopoverStyle(anchor));
    const onScrollOrResize = () => setStyle(getPopoverStyle(anchor));
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [anchorRef]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const anchor = anchorRef.current;
      const pop = popRef.current;
      if (
        pop &&
        anchor &&
        !pop.contains(e.target as Node) &&
        !anchor.contains(e.target as Node)
      ) {
        onClose();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose, anchorRef]);

  const handleKick = () => {
    sendEvent({ type: "userKick", userId: player.id });
    onClose();
  };

  const handleEditScore = () => {
    const raw = window.prompt("New score", String(totalPoints));
    if (raw === null) return;
    const n = parseInt(raw, 10);
    if (!Number.isNaN(n) && n >= 0) {
      sendEvent({ type: "userSetScore", userId: player.id, points: n });
    }
    onClose();
  };

  const handleEditName = () => {
    const name = window.prompt("Display name", player.name);
    if (name !== null && name.trim()) {
      sendEvent({ type: "userSetName", userId: player.id, name: name.trim() });
    }
    onClose();
  };

  const handleToggleAdmin = () => {
    sendEvent({ type: "userSetAdmin", userId: player.id });
    onClose();
  };

  const popoverContent = (
    <div
      ref={popRef}
      className="user-actions-popover"
      role="menu"
      aria-label="User actions"
      style={style}
    >
      <button
        type="button"
        className="user-actions-popover-btn user-actions-popover-btn-danger"
        onClick={handleKick}
        role="menuitem"
      >
        Kick out
      </button>
      <button
        type="button"
        className="user-actions-popover-btn"
        onClick={handleEditScore}
        role="menuitem"
      >
        Edit score
      </button>
      <button
        type="button"
        className="user-actions-popover-btn"
        onClick={handleEditName}
        role="menuitem"
      >
        Edit name
      </button>
      {player.type === "player" && (
        <button
          type="button"
          className="user-actions-popover-btn"
          onClick={handleToggleAdmin}
          role="menuitem"
        >
          {player.isAdmin ? "Remove admin" : "Make admin"}
        </button>
      )}
    </div>
  );

  return createPortal(popoverContent, document.body);
}
