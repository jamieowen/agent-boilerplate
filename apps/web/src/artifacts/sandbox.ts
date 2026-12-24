import type { ArtifactData } from "@repo/schemas";

export type SandboxFile = ArtifactData["sandbox-app"]["files"][number];
export type SandboxPreview = ArtifactData["sandbox-app"]["preview"];

/** One isolated workspace with its own coding agent. */
export interface Sandbox {
  readonly id: string;
  /** Asks the sandbox's coding agent to build or change the app. Resolves when it is done. */
  prompt(instruction: string, signal?: AbortSignal): Promise<void>;
  listFiles(): Promise<string[]>;
  readFile(path: string): Promise<string>;
  preview(): Promise<SandboxPreview>;
}

/**
 * Where sandbox apps are built. To use a real one (a container, or a hosted sandbox service),
 * implement this interface; ADK's `BaseEnvironment` can supply the commands and file access.
 */
export interface SandboxProvider {
  create(): Promise<Sandbox>;
  /** Reopens a sandbox, rebuilding it from saved files if it is no longer running. */
  open(id: string, files: SandboxFile[]): Promise<Sandbox>;
  destroy(id: string): Promise<void>;
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const COLOURS = ["red", "orange", "green", "teal", "blue", "purple", "pink"];

class FakeSandbox implements Sandbox {
  constructor(
    readonly id: string,
    private readonly files: Map<string, string>,
  ) {}

  /** Stands in for the coding agent: writes a sample app, then makes small visible changes to it. */
  async prompt(instruction: string) {
    const colour = COLOURS.find((c) => instruction.toLowerCase().includes(c));
    const text = escapeHtml(instruction);
    const html = this.files.get("index.html");
    if (!html) {
      this.files.set(
        "index.html",
        `<main>\n  <p class="tag">Sample app</p>\n  <h1>${text}</h1>\n  <button id="count" type="button">Clicked 0 times</button>\n</main>\n`,
      );
      this.files.set(
        "styles.css",
        `:root { --accent: ${colour ?? "blue"}; }\nbody { margin: 0; font-family: system-ui, sans-serif; background: #fff; color: #111; }\nmain { max-width: 40rem; margin: 0 auto; padding: 4rem 1.5rem; }\nh1 { font-size: 2.25rem; line-height: 1.1; }\n.tag { color: #555; }\nbutton { padding: 0.75rem 1.25rem; border: 2px solid var(--accent); border-radius: 0.5rem; background: #fff; color: #111; font: inherit; cursor: pointer; }\n`,
      );
      this.files.set(
        "app.js",
        `let count = 0;\nconst button = document.getElementById("count");\nbutton.addEventListener("click", () => {\n  count += 1;\n  button.textContent = \`Clicked \${count} times\`;\n});\n`,
      );
      return;
    }
    if (colour) {
      const css = this.files.get("styles.css") ?? "";
      this.files.set("styles.css", css.replace(/--accent: [^;]+;/, () => `--accent: ${colour};`));
    }
    this.files.set("index.html", html.replace("</main>", () => `  <p>Changed: ${text}</p>\n</main>`));
  }

  async listFiles() {
    return [...this.files.keys()];
  }

  async readFile(path: string) {
    const content = this.files.get(path);
    if (content === undefined) throw new Error(`No such file in the sandbox: ${path}`);
    return content;
  }

  async preview(): Promise<SandboxPreview> {
    const file = (path: string) => this.files.get(path) ?? "";
    return {
      kind: "html",
      html: `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width">\n<title>Preview</title>\n<style>\n${file("styles.css")}</style>\n</head>\n<body>\n${file("index.html")}<script>\n${file("app.js")}</script>\n</body>\n</html>\n`,
    };
  }
}

/** Placeholder: keeps files in memory and runs nothing. */
export class FakeSandboxProvider implements SandboxProvider {
  private readonly sandboxes = new Map<string, FakeSandbox>();

  async create() {
    return this.add(crypto.randomUUID(), []);
  }

  async open(id: string, files: SandboxFile[]) {
    return this.sandboxes.get(id) ?? this.add(id, files);
  }

  async destroy(id: string) {
    this.sandboxes.delete(id);
  }

  private add(id: string, files: SandboxFile[]) {
    const sandbox = new FakeSandbox(id, new Map(files.map((f) => [f.path, f.content])));
    this.sandboxes.set(id, sandbox);
    return sandbox;
  }
}
