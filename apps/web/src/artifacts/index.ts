import { APP_NAME, USER_ID, artifactService } from "@/agent/config";
import { InProcessJobRunner, type JobRunner } from "./jobs";
import { ArtifactManager } from "./manager";
import { recipes } from "./recipes";
import { FakeSandboxProvider, type SandboxProvider } from "./sandbox";

const globalForArtifacts = globalThis as typeof globalThis & { __jobs?: JobRunner; __sandbox?: SandboxProvider };

/** The process's artifact manager. Swap the job runner and sandbox provider here. */
export const artifacts = new ArtifactManager({
  artifactService,
  recipes,
  // Shared between route modules and kept across dev reloads, like the services in agent/config.
  jobs: (globalForArtifacts.__jobs ??= new InProcessJobRunner()),
  sandbox: (globalForArtifacts.__sandbox ??= new FakeSandboxProvider()),
});

export const chatScope = (threadId: string) => ({ appName: APP_NAME, userId: USER_ID, sessionId: threadId });
