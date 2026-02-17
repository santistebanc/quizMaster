import { useEffect } from "react";
import type { Game } from "../shared";
import { getWinners, STATE } from "../shared";
import confetti from "canvas-confetti";

/** Triggers confetti when game is over with winners. Call unconditionally (no early return) to satisfy Rules of Hooks. */
export function useConfettiOnGameOver(game: Game | null): void {
  const isGameOver = game?.state === STATE.GameOver;
  const winners = game && isGameOver ? getWinners(game) : [];

  useEffect(() => {
    if (!isGameOver || winners.length === 0) return;

    const duration = 4000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 10000 };

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) {
        clearInterval(interval);
        return;
      }
      confetti({
        ...defaults,
        particleCount: 50 * (timeLeft / duration),
        origin: { x: Math.random(), y: Math.random() - 0.2 },
      });
    }, 250);

    return () => clearInterval(interval);
  }, [isGameOver, winners.length]);
}
