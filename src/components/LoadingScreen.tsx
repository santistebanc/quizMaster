import { DynamicBackground } from "./DynamicBackground";
import "./LoadingScreen.css";

export interface LoadingScreenProps {
  /** Accessible label for screen readers (e.g. "Loading", "Connecting to room") */
  ariaLabel?: string;
}

export function LoadingScreen({ ariaLabel = "Loading" }: LoadingScreenProps = {}) {
  return (
    <>
      <DynamicBackground />
      <div
        className="loading-screen"
        style={{ position: "relative", zIndex: 1 }}
        aria-live="polite"
        aria-label={ariaLabel}
      >
        {/* Warm up app fonts so they're applied before we show main content */}
        <span className="loading-screen-font-warmup" aria-hidden>
          <span style={{ fontFamily: '"DM Sans", system-ui, sans-serif' }}>.</span>
          <span style={{ fontFamily: '"Bebas Neue", sans-serif' }}>.</span>
        </span>
        <span className="connecting-dots">
          <span className="connecting-dot" />
          <span className="connecting-dot" />
          <span className="connecting-dot" />
        </span>
      </div>
    </>
  );
}
