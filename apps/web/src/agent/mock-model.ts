import { BaseLlm, type BaseLlmConnection, type LlmRequest, type LlmResponse } from "@google/adk";

const MOCK_BRIEF = `An evening of short demos from the team, with drinks afterwards.

## Running order

| Time | What |
| --- | --- |
| 19:00 | Doors open |
| 19:30 | Welcome |
| 19:45 | Demos, ten minutes each |
| 21:00 | Drinks |

## Before the day

- Confirm the speakers and the order
- Test the projector at the venue
- Print the poster at A2

## On the day

1. Arrive by 17:30 to set up
2. Put signs at the main entrance
3. Keep a spare laptop and adapters at the front
`;

/**
 * A scripted stand-in for Gemini, selected with ADK_MODEL=mock, so the tool-call cards, state
 * sync and artifacts can be tested without an API key or model costs. It goes by words in the
 * latest message: "brief", "illustration" or "web page" makes that, "change …" updates the last
 * web page, and anything else walks the poster flow (ask_choice → set_field → create_poster).
 */
export class MockLlm extends BaseLlm {
  static override readonly supportedModels = [/^mock$/];

  constructor() {
    super({ model: "mock" });
  }

  async *generateContentAsync(request: LlmRequest): AsyncGenerator<LlmResponse, void> {
    const { contents } = request;
    const turnStart = contents.findLastIndex((c) => c.role === "user" && c.parts?.some((p) => p.text));
    const message = (contents[turnStart]?.parts ?? []).map((p) => p.text ?? "").join(" ").trim();

    const responsesIn = (from: number, to?: number) =>
      contents.slice(from, to).flatMap((c) => c.parts ?? []).flatMap((p) => (p.functionResponse?.name ? [p.functionResponse] : []));
    const earlier = responsesIn(0, Math.max(turnStart, 0));
    const responses = new Map(responsesIn(Math.max(turnStart, 0)).map((r) => [r.name!, r.response]));

    const call = (name: string, args: Record<string, unknown>) => ({ functionCall: { name, args } });
    const reply = (...parts: object[]): LlmResponse => ({ content: { role: "model", parts }, turnComplete: true });
    /** Calls a tool once, then says something. */
    const once = (name: string, args: Record<string, unknown>, after: string) =>
      responses.has(name) ? reply({ text: after }) : reply(call(name, args));

    const lastPage = earlier.findLast((r) => r.name === "create_landing_page")?.response as { id?: string } | undefined;

    if (/\b(change|update)\b/i.test(message) && lastPage?.id) {
      yield once("update_artifact", { id: lastPage.id, instruction: message }, "I'm changing the page now.");
    } else if (/\b(web ?page|web ?site|web app|landing page)\b/i.test(message)) {
      yield once("create_landing_page", { brief: "Launch Night at the Old Library" }, "Your page is being built. It opens here when it's ready.");
    } else if (/\b(illustration|image|picture)\b/i.test(message)) {
      yield once("create_illustration", { prompt: "Coloured lights over a crowd" }, "The illustration is on its way.");
    } else if (/\b(brief|document)\b/i.test(message)) {
      yield once("create_brief", { title: "Launch Night brief", markdown: MOCK_BRIEF }, "Here's a brief for the evening.");
    } else if (earlier.some((r) => r.name === "create_poster") && !/poster/i.test(message)) {
      yield reply({ text: "I'm the mock model. Ask for a poster, a brief, an illustration or a web page." });
    } else if (!responses.has("ask_choice")) {
      yield reply(
        { text: "Let's make a poster. First, a style:" },
        call("ask_choice", { question: "Which style should the poster have?", options: ["bold", "minimal", "playful"] }),
      );
    } else if (!responses.has("set_field")) {
      const answer = JSON.stringify(responses.get("ask_choice"));
      const style = ["bold", "minimal", "playful"].find((s) => answer.includes(s)) ?? "bold";
      const fields = { title: "Launch Night", subtitle: "An evening of demos", date: "Friday 9 January, 7pm", location: "The Old Library", style };
      yield reply(...Object.entries(fields).map(([name, value]) => call("set_field", { name, value })));
    } else {
      yield once("create_poster", {}, "Here's your poster.");
    }
  }

  connect(): Promise<BaseLlmConnection> {
    throw new Error("MockLlm does not support live connections");
  }
}
