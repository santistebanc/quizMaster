interface Props {
  name: string;
  totalPoints: number;
}

export function RoundBoardRowWaiting({ name, totalPoints }: Props) {
  return (
    <div className="answer-row answer-row-waiting">
      <span className="answer-name">{name}</span>
      <span className="answer-total">{totalPoints}</span>
    </div>
  );
}
