export type ToolCardStatus = "inProgress" | "executing" | "complete";

export interface AskChoiceCardProps {
  question?: string;
  options?: string[];
  /** inProgress: arguments still streaming; executing: waiting for the user; complete: answered. */
  status: ToolCardStatus;
  /** The option the user picked, once answered. */
  answer?: string;
  /** Set while a run is active and this card should not accept input. */
  disabled?: boolean;
  onRespond?: (option: string) => void;
}

/** A multiple-choice question from the agent. Presentational: CopilotKit wiring lives in the app. */
export function AskChoiceCard({ question, options = [], status, answer, disabled, onRespond }: AskChoiceCardProps) {
  const interactive = status === "executing" && !disabled;
  return (
    <div className="tool-card" data-status={status}>
      <p className="tool-card-question">{question ?? "…"}</p>
      <div className="tool-card-options">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            disabled={!interactive}
            className={status === "complete" && answer === option ? "chosen" : undefined}
            onClick={() => onRespond?.(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
