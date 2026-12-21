"use client";

import { useHumanInTheLoop } from "@copilotkit/react-core/v2";
import { z } from "zod";

const askChoiceArgs = z.object({
  question: z.string().describe("The question to ask the user"),
  options: z.array(z.string()).min(2).describe("The choices to offer"),
});

/**
 * Registers the `ask_choice` frontend tool. The agent calls it, the chat shows this card,
 * and the option the user clicks goes back to the agent as the tool result.
 */
export function useAskChoice() {
  useHumanInTheLoop({
    name: "ask_choice",
    description: "Ask the user to pick one of a few options. Returns the chosen option.",
    parameters: askChoiceArgs,
    render: ({ args, status, result, respond }) => {
      const done = status === "complete";
      return (
        <div className="card">
          <p className="card-question">{args.question ?? "…"}</p>
          <div className="card-options">
            {(args.options ?? []).map((option) => (
              <button
                key={option}
                disabled={status !== "executing"}
                className={done && result === option ? "chosen" : undefined}
                onClick={() => respond?.(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      );
    },
  });
}
