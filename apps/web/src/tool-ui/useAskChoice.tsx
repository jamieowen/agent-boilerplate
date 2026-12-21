"use client";

import { useHumanInTheLoop } from "@copilotkit/react-core/v2";
import { AskChoiceCard } from "@repo/ui/cards";
import { z } from "zod";

const askChoiceArgs = z.object({
  question: z.string().describe("The question to ask the user"),
  options: z.array(z.string()).min(2).describe("The choices to offer"),
});

/**
 * Registers the `ask_choice` frontend tool. The agent calls it, the chat shows the card,
 * and the option the user clicks goes back to the agent as the tool result.
 */
export function useAskChoice() {
  useHumanInTheLoop({
    name: "ask_choice",
    description: "Ask the user to pick one of a few options. Returns the chosen option.",
    parameters: askChoiceArgs,
    render: ({ args, status, result, respond }) => (
      <AskChoiceCard
        question={args.question}
        options={args.options}
        status={status}
        answer={typeof result === "string" ? result : undefined}
        onRespond={(option) => respond?.(option)}
      />
    ),
  });
}
