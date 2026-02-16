interface IconProps {
  className?: string;
  size?: number;
}

const defaultSize = 18;

/** Player (no admin) – person icon */
export function PlayerIcon({ className, size = defaultSize }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

/** Admin player – same as player with a small star badge on chest */
export function AdminIcon({ className, size = defaultSize }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
      {/* Small badge dot on chest */}
      <circle cx="12" cy="12.5" r="2" fill="currentColor" />
    </svg>
  );
}

/** Screen – monitor / display */
export function ScreenIcon({ className, size = defaultSize }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8" />
      <path d="M12 17v4" />
    </svg>
  );
}

/** Disconnected / offline indicator (e.g. player left the game). */
export function DisconnectedIcon({ className, size = defaultSize }: IconProps) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <title>Disconnected</title>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
      <path d="M4 4l16 16" strokeWidth="2.5" />
    </svg>
  );
}

export type UserTypeIconKind = "player" | "admin" | "screen";

export function UserTypeIcon({
  kind,
  className,
  size = defaultSize,
}: IconProps & { kind: UserTypeIconKind }) {
  if (kind === "admin") return <AdminIcon className={className} size={size} />;
  if (kind === "screen") return <ScreenIcon className={className} size={size} />;
  return <PlayerIcon className={className} size={size} />;
}
