# agent-boilerplate

A lean TypeScript starter for agents with custom tool-call UIs:
Google ADK for the agent, CopilotKit over AG-UI for the chat, one Next.js app.

The example agent helps design an event poster. It asks questions with a
clickable card, saves the answers into a typed draft, and renders the finished
poster as a React component in the chat.

## Run it

```bash
pnpm install
cp .env.example .env.local   # add GOOGLE_GENAI_API_KEY, or set ADK_MODEL=mock
pnpm dev                     # http://localhost:3000
```

`ADK_MODEL=mock` swaps Gemini for a scripted model that walks the whole flow,
so the UI can be worked on without an API key.

## Layout

```
src/app/api/copilotkit/route.ts  CopilotKit runtime + ADK agent (the only server)
src/agent/agent.ts               the ADK agent and its instruction
src/agent/tools.ts               backend tools: set_field, create_artifact
src/agent/sessions.ts            picks an ADK session service from SESSION_URI
src/agent/mock-model.ts          scripted model for ADK_MODEL=mock
src/cards/                       tool-call UIs: ask_choice card, artifact renderer
src/components/                  artifact components and their registry
src/schemas/                     zod schemas shared by tools and components
```

## How the pieces connect

- **Tool-call cards.** `ask_choice` is a frontend tool registered with
  CopilotKit's `useHumanInTheLoop`. The AG-UI bridge (`@ag-ui/adk-js`) exposes
  it to the ADK agent, pauses the run while the card is shown, and resumes it
  with the user's choice as the tool result.
- **Captured data.** `set_field` validates each value against the zod schema
  and writes it to the `draft` key in ADK session state. The instruction reads
  it back through `{draft?}`, and state deltas stream to the UI (the Draft panel).
- **Artifacts.** `create_artifact` validates the whole draft and returns
  `{component, props}`. The chat looks the component up in the registry,
  validates the props again, and renders it.

## What ADK provides, and what it doesn't

Sessions, artifacts, memory, state scopes and tracing come from ADK itself,
so there is no adapter layer here. Set `SESSION_URI` to choose sessions:

| `SESSION_URI` | Service |
|---|---|
| `memory://` (default) | `InMemorySessionService` |
| `sqlite://.data/sessions.db` | `SqliteSessionService` (Node's built-in `node:sqlite`) |
| `postgresql://…` | `DatabaseSessionService` (add `@mikro-orm/postgresql`) |

Not yet included: PNG rendering of artifacts, image compositing, auth (the
user ID is fixed to `local-user`), and models other than Gemini (ADK JS has no
built-in Claude or OpenAI support).

## Dependency notes

- `@ag-ui/client` and `@ag-ui/core` are pinned to the version CopilotKit uses,
  and `@copilotkit/runtime` is pointed at the app's zod 4, so there is one copy
  of the AG-UI agent classes. Without this the runtime rejects `ADKJSAgent`.
- `hono` stays on 4.x because 5.x dropped the `hono/vercel` adapter.
- `@google/adk` and `@ag-ui/adk-js` are listed in `serverExternalPackages`
  and must never be imported from client components.
