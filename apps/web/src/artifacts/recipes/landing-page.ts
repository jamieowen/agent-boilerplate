import { setTimeout as wait } from "node:timers/promises";
import { z } from "zod";
import { defineRecipe } from "../recipe";
import type { Sandbox } from "../sandbox";

/** The app as the UI needs it. Files are kept in the artifact, so it outlives its sandbox. */
async function capture(sandbox: Sandbox) {
  const files = await Promise.all((await sandbox.listFiles()).map(async (path) => ({ path, content: await sandbox.readFile(path) })));
  return { sandboxId: sandbox.id, files, preview: await sandbox.preview() };
}

/** A web app built by the coding agent of a connected sandbox. */
export const landingPage = defineRecipe({
  name: "landing_page",
  type: "sandbox-app",
  description:
    "Build a small web page for the event in a sandbox. It is built in the background and appears when ready. To change it later, call update_artifact.",
  input: z.object({ brief: z.string().describe("What the page is for and what it should contain") }),
  background: true,
  title: () => "Landing page",
  run: async ({ input, job, sandbox: provider }) => {
    await job.step("Starting sandbox", 0.1);
    const sandbox = await provider.create();
    try {
      await wait(1500, undefined, { signal: job.signal });
      await job.step("Writing code", 0.35);
      await sandbox.prompt(input.brief, job.signal);
      await wait(2000, undefined, { signal: job.signal });
      await job.step("Building", 0.7);
      await wait(1500, undefined, { signal: job.signal });
      await job.step("Starting preview", 0.9);
      await wait(700, undefined, { signal: job.signal });
      return await capture(sandbox);
    } catch (error) {
      await provider.destroy(sandbox.id);
      throw error;
    }
  },
  update: async ({ data, instruction, job, sandbox: provider }) => {
    await job.step("Opening sandbox", 0.1);
    const sandbox = await provider.open(data.sandboxId, data.files);
    await wait(800, undefined, { signal: job.signal });
    await job.step("Changing code", 0.4);
    await sandbox.prompt(instruction, job.signal);
    await wait(1800, undefined, { signal: job.signal });
    await job.step("Rebuilding", 0.8);
    await wait(900, undefined, { signal: job.signal });
    return capture(sandbox);
  },
  dispose: ({ data, sandbox }) => sandbox.destroy(data.sandboxId),
});
