import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { ClientMessage } from "../../shared";
import { PlayerIcon, AdminIcon } from "../icons/UserTypeIcons";

interface Props {
  userId: string;
  currentIsAdmin: boolean;
  sendEvent: (event: ClientMessage["event"]) => void;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement | null>;
}

export function AdminPrivilegeDropdown({
  userId,
  currentIsAdmin,
  sendEvent,
  onClose,
  anchorRef,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useLayoutEffect(() => {
    if (!anchorRef.current) return;
    const rect = anchorRef.current.getBoundingClientRect();
    setPosition({
      top: rect.bottom + 4,
      left: rect.left,
    });
  }, [anchorRef]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        ref.current &&
        !ref.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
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

  const handleSelect = (e: React.MouseEvent, makeAdmin: boolean) => {
    e.stopPropagation();
    if (makeAdmin !== currentIsAdmin) {
      sendEvent({ type: "userSetAdmin", userId });
    }
    onClose();
  };

  return createPortal(
    <div
      ref={ref}
      className="admin-privilege-dropdown"
      style={{
        position: "fixed",
        top: `${position.top}px`,
        left: `${position.left}px`,
        zIndex: 9999,
      }}
      role="menu"
    >
      <button
        type="button"
        className={`admin-privilege-option ${!currentIsAdmin ? "admin-privilege-option-active" : ""}`}
        onClick={(e) => handleSelect(e, false)}
        role="menuitem"
      >
        <PlayerIcon size={18} />
        <span>Player</span>
      </button>
      <button
        type="button"
        className={`admin-privilege-option ${currentIsAdmin ? "admin-privilege-option-active" : ""}`}
        onClick={(e) => handleSelect(e, true)}
        role="menuitem"
      >
        <AdminIcon size={18} />
        <span>Admin</span>
      </button>
    </div>,
    document.body
  );
}
