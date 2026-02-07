import { useCurrentGame } from "../../hooks/useCurrentGame";

export function IntroScreen() {
  const data = useCurrentGame();
  if (!data) return null;
  const roundNum = (data.game.currentRound ?? 0) + 1;
  return (
    <div className="round-screen intro-screen">
      <h1 className="round-big-text">Round {roundNum}</h1>
      <p className="round-subtext">of {data.game.rounds.length}</p>
    </div>
  );
}
