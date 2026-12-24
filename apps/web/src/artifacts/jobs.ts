import type { JobProgress } from "@repo/schemas";

/** What a running job may do. `step` also stops a cancelled job, by throwing. */
export interface JobContext {
  step(step: string, progress: number): Promise<void>;
  signal: AbortSignal;
}

/**
 * Runs artifact builds outside the agent's turn. Only the manager uses it.
 * To use a real queue (Cloud Tasks, BullMQ, …), implement this interface.
 */
export interface JobRunner {
  /** Starts work and returns at once. `work` handles its own failures. */
  enqueue(jobId: string, work: (job: JobContext) => Promise<void>): Promise<void>;
  /** Progress of a queued or running job; undefined once finished, or if it never existed. */
  get(jobId: string): Promise<JobProgress | undefined>;
  /** Stops a job and resolves when it can no longer write anything. */
  cancel(jobId: string): Promise<void>;
}

interface RunningJob {
  progress: JobProgress;
  controller: AbortController;
  done: Promise<void>;
}

/** Runs jobs in this process. Needs a long-lived Node server; jobs are lost when it restarts. */
export class InProcessJobRunner implements JobRunner {
  private readonly jobs = new Map<string, RunningJob>();

  async enqueue(jobId: string, work: (job: JobContext) => Promise<void>) {
    const controller = new AbortController();
    const running: RunningJob = { progress: { step: "Queued", progress: 0 }, controller, done: Promise.resolve() };
    this.jobs.set(jobId, running);
    running.done = work({
      signal: controller.signal,
      step: async (step, progress) => {
        controller.signal.throwIfAborted();
        running.progress = { step, progress };
      },
    })
      .catch((error) => console.error(`Artifact job ${jobId} failed`, error))
      .finally(() => this.jobs.delete(jobId));
  }

  async get(jobId: string) {
    return this.jobs.get(jobId)?.progress;
  }

  async cancel(jobId: string) {
    const running = this.jobs.get(jobId);
    running?.controller.abort();
    await running?.done;
  }
}
