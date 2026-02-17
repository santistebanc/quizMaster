import type { ReactNode } from "react";
import { DynamicBackground } from "./DynamicBackground";

/** Shared layout: background + content layer (used by HomePage and RoomPage). */
export function PageLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DynamicBackground />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </>
  );
}
