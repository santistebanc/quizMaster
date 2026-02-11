import { CorrectIcon, WrongIcon } from "../icons/CorrectWrongIcons";
import "./ResultDisplay.css";

interface Props {
    type: "correct" | "wrong";
    answer?: string;
}

/**
 * Reusable result display component for correct/wrong answer states.
 */
export function ResultDisplay({ type, answer }: Props) {
    const isCorrect = type === "correct";
    return (
        <div className="result-display">
            <div className={`result-icon result-${type}`}>
                {isCorrect ? (
                    <CorrectIcon size={72} />
                ) : (
                    <WrongIcon size={72} />
                )}
            </div>
            {answer && <p className="result-answer">{answer}</p>}
        </div>
    );
}
