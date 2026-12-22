import { cva } from "class-variance-authority";
import { Button } from "@repo/ui/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@repo/ui/components/ui/card";
import { Skeleton } from "@repo/ui/components/ui/skeleton";
import { cn } from "@repo/ui/lib/utils";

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
  className?: string;
}

export const askChoiceCardVariants = cva("w-full max-w-xl gap-3 py-4 shadow-none transition-colors", {
  variants: {
    status: {
      inProgress: "border-dashed",
      executing: "border-foreground/20",
      complete: "",
    },
  },
  defaultVariants: { status: "executing" },
});

export const askChoiceOptionVariants = cva("rounded-full", {
  variants: {
    state: {
      default: "",
      chosen: "disabled:opacity-100",
      inactive: "text-muted-foreground",
    },
  },
  defaultVariants: { state: "default" },
});

function optionState(status: ToolCardStatus, option: string, answer?: string) {
  if (status !== "complete") return "default";
  return option === answer ? "chosen" : "inactive";
}

/** A multiple-choice question from the agent. Presentational: CopilotKit wiring lives in the app. */
export function AskChoiceCard({ question, options = [], status, answer, disabled, onRespond, className }: AskChoiceCardProps) {
  const interactive = status === "executing" && !disabled;
  return (
    <Card data-status={status} className={cn(askChoiceCardVariants({ status }), className)}>
      <CardHeader className="px-4">
        <CardTitle className="text-sm">
          {question ?? <Skeleton className="h-4 w-48" aria-label="Loading question" />}
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2 px-4" role="group" aria-label={question ?? "Options"}>
        {options.map((option) => {
          const state = optionState(status, option, answer);
          return (
            <Button
              key={option}
              type="button"
              size="sm"
              variant={state === "chosen" ? "default" : "outline"}
              disabled={!interactive}
              aria-pressed={status === "complete" ? state === "chosen" : undefined}
              className={askChoiceOptionVariants({ state })}
              onClick={() => onRespond?.(option)}
            >
              {option}
            </Button>
          );
        })}
      </CardContent>
    </Card>
  );
}
