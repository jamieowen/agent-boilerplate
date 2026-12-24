import type { BaseArtifactService } from "@google/adk";
import { type ArtifactRecord, type ArtifactSnapshot, artifactRecordSchema, artifactTypes } from "@repo/schemas";
import type { JobContext, JobRunner } from "./jobs";
import type { AnyRecipe, BuildContext } from "./recipe";
import type { SandboxProvider } from "./sandbox";

/** The chat an artifact belongs to. */
export interface ArtifactScope {
  appName: string;
  userId: string;
  sessionId: string;
}

/** A refusal the agent or user can act on, as opposed to a bug. */
export class ArtifactError extends Error {}

const RECORD = "record.json";
const INTERRUPTED = "Interrupted because the server restarted.";

const noJob = (): JobContext => ({ step: async () => {}, signal: new AbortController().signal });
const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error));

/**
 * Creates, updates, reads and deletes artifacts. ADK's artifact service is the only store: each
 * artifact is `<id>/record.json`, with its files beside it at `<id>/r<revision>/<name>`, so an
 * update never overwrites the files of the version on screen.
 */
export class ArtifactManager {
  constructor(
    private readonly deps: {
      artifactService: BaseArtifactService;
      jobs: JobRunner;
      sandbox: SandboxProvider;
      recipes: Record<string, AnyRecipe>;
    },
  ) {}

  async create(scope: ArtifactScope, recipe: AnyRecipe, input: unknown): Promise<ArtifactRecord> {
    const now = Date.now();
    const record: ArtifactRecord = {
      id: crypto.randomUUID(),
      type: recipe.type,
      recipe: recipe.name,
      title: recipe.title(input),
      status: "creating",
      revision: 0,
      defaultMode: recipe.defaultMode,
      createdAt: now,
      updatedAt: now,
    };
    return this.build(scope, record, recipe, (context) => recipe.run({ ...context, input }));
  }

  async update(scope: ArtifactScope, id: string, instruction: string): Promise<ArtifactRecord> {
    const record = (await this.get(scope, id))?.record;
    if (!record) throw new ArtifactError("There is no artifact with that ID in this chat.");
    if (record.status === "creating") throw new ArtifactError("It is still being built. Try again when it is ready.");
    const recipe = this.deps.recipes[record.recipe];
    if (!recipe?.update || record.data === undefined) {
      throw new ArtifactError("This artifact can't be updated. Create a new one instead.");
    }
    const data = artifactTypes[record.type].parse(record.data);
    const update = recipe.update;
    return this.build(scope, { ...record, status: "creating", error: undefined }, recipe, (context) =>
      update({ ...context, data, instruction }),
    );
  }

  async get(scope: ArtifactScope, id: string): Promise<ArtifactSnapshot | undefined> {
    let record = await this.load(scope, id);
    if (!record) return undefined;
    let job;
    if (record.status === "creating") {
      job = record.jobId ? await this.deps.jobs.get(record.jobId) : undefined;
      if (!job) {
        // The job is gone. Either it finished since the record was read, or it died with the server.
        record = (await this.load(scope, id)) ?? record;
        if (record.status === "creating") record = { ...record, status: "failed", error: INTERRUPTED };
      }
    }
    return { record, job, ageMs: Date.now() - record.createdAt };
  }

  async list(scope: ArtifactScope): Promise<string[]> {
    const keys = await this.deps.artifactService.listArtifactKeys(scope);
    // ADK also lists the user's own cross-chat artifacts ("user:…"); those aren't this chat's.
    return keys.filter((key) => !key.startsWith("user:") && key.endsWith(`/${RECORD}`)).map((key) => key.slice(0, -RECORD.length - 1));
  }

  async file(scope: ArtifactScope, id: string, path: string) {
    const part = await this.deps.artifactService.loadArtifact({ ...scope, filename: `${id}/${path}` });
    const { data, mimeType } = part?.inlineData ?? {};
    return data && mimeType ? { bytes: Buffer.from(data, "base64"), mimeType } : undefined;
  }

  /** Deletes everything a chat made. Jobs stop first, so none can write afterwards. */
  async removeAll(scope: ArtifactScope): Promise<void> {
    // An unreadable record must not make the chat impossible to delete.
    const load = (id: string) => this.load(scope, id).catch(() => undefined);
    for (const id of await this.list(scope)) {
      const jobId = (await load(id))?.jobId;
      if (jobId) await this.deps.jobs.cancel(jobId);
      const record = await load(id);
      if (record?.data !== undefined) {
        await this.deps.recipes[record.recipe]
          ?.dispose?.({ data: record.data, sandbox: this.deps.sandbox })
          .catch((error) => console.error(`Could not dispose of artifact ${id}`, error));
      }
    }
    const { artifactService } = this.deps;
    for (const filename of await artifactService.listArtifactKeys(scope)) {
      if (!filename.startsWith("user:")) await artifactService.deleteArtifact({ ...scope, filename });
    }
  }

  private async build(
    scope: ArtifactScope,
    record: ArtifactRecord,
    recipe: AnyRecipe,
    work: (context: BuildContext) => Promise<unknown>,
  ): Promise<ArtifactRecord> {
    const revision = record.revision + 1;
    const run = async (job: JobContext): Promise<ArtifactRecord> => {
      const result = await work({
        job,
        sandbox: this.deps.sandbox,
        files: {
          save: async (name, content, mimeType) => {
            job.signal.throwIfAborted();
            const path = `r${revision}/${name}`;
            await this.save(scope, `${record.id}/${path}`, content, mimeType);
            return path;
          },
        },
      });
      job.signal.throwIfAborted();
      const data = artifactTypes[record.type].parse(result);
      return this.store(scope, { ...record, status: "ready", revision, data, jobId: undefined });
    };

    // In the tool call: nothing is stored unless it works, and the tool reports the error.
    if (!recipe.background) return run(noJob());

    const jobId = crypto.randomUUID();
    const creating = await this.store(scope, { ...record, status: "creating", jobId });
    await this.deps.jobs.enqueue(jobId, async (job) => {
      try {
        await run(job);
      } catch (error) {
        if (job.signal.aborted) return;
        await this.store(scope, { ...record, status: "failed", error: messageOf(error), jobId: undefined });
      }
    });
    return creating;
  }

  private async load(scope: ArtifactScope, id: string): Promise<ArtifactRecord | undefined> {
    const file = await this.file(scope, id, RECORD);
    return file && artifactRecordSchema.parse(JSON.parse(file.bytes.toString("utf8")));
  }

  private async store(scope: ArtifactScope, record: ArtifactRecord): Promise<ArtifactRecord> {
    const updated = { ...record, updatedAt: Date.now() };
    await this.save(scope, `${record.id}/${RECORD}`, JSON.stringify(updated), "application/json");
    return updated;
  }

  private async save(scope: ArtifactScope, filename: string, content: string | Uint8Array, mimeType: string) {
    const data = Buffer.from(content as Uint8Array).toString("base64");
    await this.deps.artifactService.saveArtifact({ ...scope, filename, artifact: { inlineData: { data, mimeType } } });
  }
}
