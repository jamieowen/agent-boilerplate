import { BaseLlm, type BaseLlmConnection, type LlmRequest, type LlmResponse } from "@google/adk";

/**
 * A scripted stand-in for Gemini, selected with ADK_MODEL=mock.
 * It walks the poster flow (ask_choice → set_field → create_artifact) so the tool-call cards,
 * state sync and artifact rendering can be tested without an API key or model costs.
 */
export class MockLlm extends BaseLlm {
  static override readonly supportedModels = [/^mock$/];

  constructor() {
    super({ model: "mock" });
  }

  async *generateContentAsync(request: LlmRequest): AsyncGenerator<LlmResponse, void> {
    const responses = new Map<string, unknown>();
    for (const content of request.contents) {
      for (const part of content.parts ?? []) {
        if (part.functionResponse?.name) responses.set(part.functionResponse.name, part.functionResponse.response);
      }
    }

    const call = (name: string, args: Record<string, unknown>) => ({ functionCall: { name, args } });
    const reply = (parts: object[]): LlmResponse => ({ content: { role: "model", parts }, turnComplete: true });

    if (!responses.has("ask_choice")) {
      yield reply([
        { text: "Let's make a poster. First, a style:" },
        call("ask_choice", { question: "Which style should the poster have?", options: ["bold", "minimal", "playful"] }),
      ]);
    } else if (!responses.has("set_field")) {
      const answer = JSON.stringify(responses.get("ask_choice"));
      const style = ["bold", "minimal", "playful"].find((s) => answer.includes(s)) ?? "bold";
      const fields = { title: "Launch Night", subtitle: "An evening of demos", date: "Friday 9 January, 7pm", location: "The Old Library", style };
      yield reply(Object.entries(fields).map(([name, value]) => call("set_field", { name, value })));
    } else if (!responses.has("create_artifact")) {
      yield reply([call("create_artifact", { component: "poster" })]);
    } else {
      yield reply([{ text: "Here's your poster." }]);
    }
  }

  connect(): Promise<BaseLlmConnection> {
    throw new Error("MockLlm does not support live connections");
  }
}
