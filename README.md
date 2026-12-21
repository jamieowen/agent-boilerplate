# agent-boilerplate

A lean TypeScript starter for agents with custom tool-call UIs:
Google ADK for the agent, CopilotKit over AG-UI for the chat, in a
pnpm + Turborepo monorepo with a Storybook for the UI.

The example agent helps design an event poster. It asks questions with a
clickable card, saves the answers into a typed draft, and renders the finished
poster as a React component in the chat.

## Run it

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # add GOOGLE_GENAI_API_KEY, or set ADK_MODEL=mock
pnpm dev                                       # web on :3000, Storybook on :6006
```

`ADK_MODEL=mock` swaps Gemini for a scripted model that walks the whole flow,
so the UI can be worked on without an API key.

Other commands: `pnpm build`, `pnpm typecheck`, `pnpm storybook` (Storybook only).

## Layout

```
apps/web             Next.js: chat UI, CopilotKit runtime route and the ADK agent (the only server)
  src/agent/           the agent, its backend tools, session service choice, mock model
  src/tool-ui/         hooks that connect @repo/ui cards to CopilotKit
apps/storybook       Storybook (React + Vite), published to GitHub Pages; config only
packages/ui          shared React UI, stories next to each component
  src/cards/           tool-call cards: interactive, props-driven, no CopilotKit imports
  src/artifacts/       artifact components + registry: static and self-contained
  src/fixtures/        example props for stories (and later render previews)
packages/schemas     zod schemas shared by tools, cards and artifacts
packages/tsconfig    shared TypeScript configs
```

Packages ship TypeScript source; Next.js transpiles them (`transpilePackages`)
and Storybook's Vite build handles them directly.

### Rules for `packages/ui`

- **Cards** take plain props (`status`, `onRespond`, …). The CopilotKit wiring
  (`useHumanInTheLoop`, `useRenderTool`) lives in `apps/web/src/tool-ui`, so
  every card state can be shown in Storybook without a running agent.
- **Artifacts** use inline styles and set their own fonts and size, so they look
  the same in the chat, in Storybook and in a future headless screenshot. They
  never import from `cards/` or the chat stylesheet. When a PNG render worker is
  added, `artifacts/` moves into its own package.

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

## Storybook on GitHub Pages

`.github/workflows/storybook.yml` builds Storybook and deploys it to GitHub
Pages on every push to `main` (or when run by hand). Turn Pages on once under
Settings → Pages → Source: **GitHub Actions**.

## Dependency notes

- `pnpm-workspace.yaml` pins `@ag-ui/client` and `@ag-ui/core` to the version
  CopilotKit uses, and points `@copilotkit/runtime` at zod 4, so there is one
  copy of the AG-UI agent classes. Without this the runtime rejects `ADKJSAgent`.
- `hono` stays on 4.x because 5.x dropped the `hono/vercel` adapter.
- `@google/adk` and `@ag-ui/adk-js` are listed in `serverExternalPackages`
  and must never be imported from client components.
