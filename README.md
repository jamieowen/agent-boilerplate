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
  src/agent/           the agent, its tools, session service, history restore, mock model
  src/app/api/         copilotkit (agent runtime) and sessions (list, delete) routes
  src/sessions/        hooks for the sessions sidebar and the open thread
  src/components/      next-themes provider and the connected theme toggle
apps/storybook       Storybook (React + Vite), published to GitHub Pages; config only
packages/ui          shared React UI and the design system, stories next to each component
  src/styles/          globals.css: Tailwind, light/dark tokens, CopilotKit override
  src/components/ui/   shadcn/ui primitives (our copies, edited freely)
  src/lib/, src/hooks/ cn() helper, use-mobile
  src/cards/           tool-call cards: interactive, props-driven, no CopilotKit imports
  src/chat/            CopilotKit wiring for the cards, code rendering in messages, chat stories
  src/artifacts/       artifact components + registry: static and self-contained
  src/sessions/        sessions sidebar list
  src/draft/           Draft panel
  src/theme/           light / dark / system menu
  src/layout/          AppShell: sidebar, header, main area, right panel
  src/fixtures/        example props and conversations for stories
  src/storybook/       decorator that runs CopilotKit in Storybook without a backend
packages/schemas     zod schemas shared by tools, cards and artifacts
packages/tsconfig    shared TypeScript configs
```

Packages ship TypeScript source; Next.js transpiles them (`transpilePackages`)
and Storybook's Vite build handles them directly.

### Rules for `packages/ui`

- **Cards** take plain props (`status`, `onRespond`, …). The CopilotKit wiring
  (`useHumanInTheLoop`, `useRenderTool`) lives in `src/chat`, shared by the app
  and the chat stories, so every card state can be shown without a running agent.
- **Variants** use `cva()`, exported next to each component (`askChoiceCardVariants`,
  `statusCardVariants`, …). Colours come from theme tokens (`bg-muted`,
  `text-muted-foreground`), never raw values, so dark mode needs no extra classes.
- **Artifacts** use fixed colours and their own font, never theme tokens or `dark:`,
  so they look the same in light and dark mode, in Storybook and in a future
  headless screenshot. They never import from `cards/` or the chat. When a PNG
  render worker is added, `artifacts/` moves into its own package.

## Styling and dark mode

Tailwind v4, shadcn/ui and class-variance-authority. `packages/ui/src/styles/globals.css`
is the only stylesheet: the shadcn neutral palette as CSS variables for light
(`:root`) and dark (`.dark`), Inter, and a block that hands those variables to
CopilotKit's chat so it follows the same theme. Apps import it after
CopilotKit's stylesheet.

- **Dark mode:** `next-themes` puts `class="dark"` on `<html>`: system setting by
  default, light / dark / system from the header menu, remembered in the browser.
- **Adding a shadcn component:** `pnpm dlx shadcn@latest add <name>` in
  `apps/web` writes it into `packages/ui/src/components/ui` (see the two
  `components.json` files). Two components differ from shadcn's: the sidebar
  skeleton has fixed widths (random ones broke hydration) and the scroll area is
  focusable by keyboard.
- **Code in chat messages:** CopilotKit's bundled markdown renderer shows fenced
  code blocks as one-line inline code. `messageViewSlot` from `@repo/ui/chat`,
  passed to `CopilotChat`, replaces its `pre` and `code` elements.
- **Layout:** the page is fixed to the window, so only the messages scroll and
  the chat input stays at the bottom. The chats sidebar is a slide-over on phones;
  the Draft panel is a column from 1280px wide and a slide-over below.
- **CopilotKit inspector:** off unless `NEXT_PUBLIC_COPILOTKIT_INSPECTOR=true`
  in development, because its bubble sits over the header. Never in production.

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

## Saved chats

The left sidebar lists saved chats, newest first. Each chat is one CopilotKit
thread and one ADK session with the same ID, and the open one is kept in the URL
(`?thread=…`), so a reload reopens it.

- **List and delete:** `/api/sessions` calls ADK's `listSessions` and
  `deleteSession`. Titles come from a `title` key in session state, set from the
  first user message by a `beforeAgentCallback`.
- **Reopening:** CopilotKit's `InMemoryAgentRunner` only remembers threads seen
  since the server started. `AdkSessionRunner` (`src/agent/runner.ts`) falls back
  to the saved ADK session for any other thread. It rebuilds the AG-UI messages
  and UI state (`src/agent/history.ts`) and sends them as snapshots when the chat
  connects.
- **No duplicate history:** restored messages reuse the IDs the AG-UI bridge
  already knows (the browser's own message IDs, ADK event IDs for model output,
  `<eventId>:<toolCallId>` for tool results). So the next turn on a restored
  chat doesn't replay history into ADK.

ADK's session event history is the single record of each chat; the UI's copy
is rebuilt from it when needed.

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

Every component has stories, including CopilotKit's chat view, messages and
input with our tool cards, and the whole page (`Layout/AppShell`). The toolbar
switches light and dark, and the Accessibility panel runs axe on each story.
Chat stories use fixed conversations (`src/fixtures/conversations.ts`) and a
stubbed runtime, so they need no agent.

## Dependency notes

- `pnpm-workspace.yaml` pins `@ag-ui/client` and `@ag-ui/core` to the version
  CopilotKit uses, and points `@copilotkit/runtime` at zod 4, so there is one
  copy of the AG-UI agent classes. Without this the runtime rejects `ADKJSAgent`.
- `hono` stays on 4.x because 5.x dropped the `hono/vercel` adapter.
- `@google/adk` and `@ag-ui/adk-js` are listed in `serverExternalPackages`
  and must never be imported from client components.
