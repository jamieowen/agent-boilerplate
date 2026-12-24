# agent-boilerplate

A lean TypeScript starter for agents with custom tool-call UIs:
Google ADK for the agent, CopilotKit over AG-UI for the chat, in a
pnpm + Turborepo monorepo with a Storybook for the UI.

The example agent helps design an event poster. It asks questions with a
clickable card, saves the answers into a typed draft, and renders the finished
poster as a React component in the chat. It can also write a brief, and make an
illustration or a small web page in the background (with placeholder workers).

## Run it

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # add GOOGLE_GENAI_API_KEY, or set ADK_MODEL=mock
pnpm dev                                       # web on :3000, Storybook on :6006
```

`ADK_MODEL=mock` swaps Gemini for a scripted model that walks the whole flow,
so the UI can be worked on without an API key. It goes by words in the message:
"poster", "brief", "illustration", "web page", then "change the colour to green".

Other commands: `pnpm build`, `pnpm typecheck`, `pnpm storybook` (Storybook only).

## Layout

```
apps/web             Next.js: chat UI, CopilotKit runtime route and the ADK agent (the only server)
  src/agent/           the agent, its tools, session service, history restore, mock model
  src/artifacts/       recipes, the artifact manager, job runner and sandbox
  src/app/api/         copilotkit (agent runtime), sessions and artifacts routes
  src/sessions/        hooks for the sessions sidebar and the open thread
  src/components/      next-themes provider and the connected theme toggle
apps/storybook       Storybook (React + Vite), published to GitHub Pages; config only
packages/ui          shared React UI and the design system, stories next to each component
  src/styles/          globals.css: Tailwind, light/dark tokens, CopilotKit override
  src/components/ui/   shadcn/ui primitives (our copies, edited freely)
  src/lib/, src/hooks/ cn() helper, use-mobile
  src/cards/           tool-call cards: interactive, props-driven, no CopilotKit imports
  src/chat/            CopilotKit wiring for the cards, code rendering in messages, chat stories
  src/artifacts/       artifact views (one per type), split panel, full screen
    runtime-components/  React components artifacts can mount: static, self-contained
  src/sessions/        sessions sidebar list
  src/draft/           Draft panel
  src/theme/           light / dark / system menu
  src/layout/          AppShell: sidebar, header, main area, right panel
  src/fixtures/        example props and conversations for stories
  src/storybook/       decorator that runs CopilotKit in Storybook without a backend
packages/schemas     zod schemas shared by tools, cards and artifacts, including the artifact types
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
- **Runtime components** use fixed colours and their own font, never theme tokens or `dark:`,
  so they look the same in light and dark mode, in Storybook and in a future
  headless screenshot. They never import from `cards/` or the chat. When a PNG
  render worker is added, `runtime-components/` moves into its own package.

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
- **Artifacts.** Tools such as `create_poster` store an artifact and return its ID.
  The chat looks it up by ID and draws it, so a message always shows the latest version.

## Artifacts

Two separate ideas:

- A **type** says how an artifact is displayed. There are few, and they are rarely added.
- A **recipe** says what to make and how: its input, whether it runs in the
  background, and the type it outputs. Each recipe is a `create_<name>` tool for the agent.

| Type | Displayed with | Opens in |
|---|---|---|
| `media` | `<img>`, `<video>` or `<audio>`, by MIME type | full screen |
| `runtime-component` | a React component | split, full screen |
| `document` | rendered Markdown | split, full screen |
| `sandbox-app` | an isolated iframe, plus a Code tab | split (by itself when made), full screen |

| Recipe | Outputs | Runs |
|---|---|---|
| `poster` | `runtime-component` | in the tool call, from the draft |
| `brief` | `document` | in the tool call |
| `illustration` | `media` | as a job |
| `landing_page` | `sandbox-app` | as a job, in a sandbox; can be changed with `update_artifact` |

Every type also has an inline preview in the message. Below 1024px, split opens
full screen.

### Add a recipe

1. Add its name to `recipeNames` in `packages/schemas/src/artifacts/recipes.ts`.
2. Write it with `defineRecipe` in `apps/web/src/artifacts/recipes/` and add it to `index.ts` there.
3. Mention it in the agent's instruction (`src/agent/agent.ts`).

```ts
export const illustration = defineRecipe({
  name: "illustration",
  type: "media", // fixes what `run` must return
  description: "Create an illustration from a description.", // for the model
  input: z.object({ prompt: z.string() }), // the tool's parameters
  background: true,
  title: (input) => input.prompt,
  run: async ({ input, job, files }) => {
    await job.step("Rendering", 0.5); // progress in the UI; stops here if cancelled
    const file = await files.save("illustration.svg", svg, "image/svg+xml");
    return { mimeType: "image/svg+xml", file, alt: input.prompt };
  },
});
```

Optional: `prepare` (read session state, or refuse before anything is stored),
`update`, `dispose` and `defaultMode`.

### Add a runtime component or a type

- **Component:** its props in `runtimeComponent` (`packages/schemas/src/artifacts/types.ts`)
  and the component in `packages/ui/src/artifacts/runtime-components/`.
- **Type:** its data schema in `artifactTypes` (same file) and a view with
  `defineArtifactView` in `packages/ui/src/artifacts/types/`.

`pnpm typecheck` names whichever half is missing.

### Storage, jobs and sandboxes

- **Storage** is ADK's artifact service, chosen by `ARTIFACT_URI`: `memory://` (default),
  `file://.data/artifacts` or `gs://bucket` (add `@google-cloud/storage`). Each artifact is
  `<id>/record.json` plus its files. Artifacts belong to one chat and are deleted with it.
- **Jobs** run in the server process (`InProcessJobRunner`), so they need a long-lived Node
  server, and a restart marks unfinished artifacts as interrupted. For a queue, implement `JobRunner`.
- **Sandboxes** are a placeholder (`FakeSandboxProvider`) that returns a sample page and runs
  nothing. For a real one with its own coding agent, implement `SandboxProvider`.
- Both are chosen in `apps/web/src/artifacts/index.ts`.
- **Live updates:** the browser polls each second while something is being built, because
  the agent's run ends before the job does. The agent isn't told when a job finishes; it
  can check with `get_artifact`.
- **Generated content is isolated:** apps run in an iframe without access to this site, and
  files are served with a policy that stops an SVG from running scripts.

## Saved chats

The left sidebar lists saved chats, newest first. Each chat is one CopilotKit
thread and one ADK session with the same ID, and the open one is kept in the URL
(`?thread=…`), so a reload reopens it.

- **List and delete:** `/api/sessions` calls ADK's `listSessions` and
  `deleteSession`. Deleting also stops the chat's jobs and removes its artifacts. Titles come from a `title` key in session state, set from the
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

Not yet included: real job queues and sandboxes, PNG rendering of artifacts, image compositing, auth (the
user ID is fixed to `local-user`), and models other than Gemini (ADK JS has no
built-in Claude or OpenAI support).

## Storybook on GitHub Pages

`.github/workflows/storybook.yml` builds Storybook and deploys it to GitHub
Pages on every push to `main` (or when run by hand). Turn Pages on once under
Settings → Pages → Source: **GitHub Actions**.

Every component has stories, including CopilotKit's chat view, messages and
input with our tool cards, and the whole page (`Layout/AppShell`). The toolbar
switches light and dark, and the Accessibility panel runs axe on each story.
Chat stories use fixed conversations and artifacts (`src/fixtures/`) and a
stubbed runtime, so they need no agent.

## Dependency notes

- `pnpm-workspace.yaml` pins `@ag-ui/client` and `@ag-ui/core` to the version
  CopilotKit uses, and points `@copilotkit/runtime` at zod 4, so there is one
  copy of the AG-UI agent classes. Without this the runtime rejects `ADKJSAgent`.
- `hono` stays on 4.x because 5.x dropped the `hono/vercel` adapter.
- `@google/adk` and `@ag-ui/adk-js` are listed in `serverExternalPackages`
  and must never be imported from client components.
