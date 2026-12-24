import { setTimeout as wait } from "node:timers/promises";
import { z } from "zod";
import { defineRecipe } from "../recipe";

/** Placeholder picture: overlapping circles whose colours come from the prompt. */
function placeholderSvg(prompt: string) {
  let seed = [...prompt].reduce((hash, c) => (hash * 31 + c.codePointAt(0)!) >>> 0, 7);
  const next = (max: number) => (seed = (seed * 1664525 + 1013904223) >>> 0) % max;
  const circles = Array.from(
    { length: 9 },
    () => `<circle cx="${next(800)}" cy="${next(500)}" r="${60 + next(140)}" fill="hsl(${next(360)} 70% 60%)" fill-opacity="0.6"/>`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500"><rect width="800" height="500" fill="hsl(${next(360)} 40% 94%)"/>${circles.join("")}</svg>`;
}

/** Shows a job with steps, and a file kept in ADK's artifact storage. Swap `run` for a real image model. */
export const illustration = defineRecipe({
  name: "illustration",
  type: "media",
  description: "Create an illustration from a description. It is made in the background and appears when ready.",
  input: z.object({ prompt: z.string().describe("What the illustration should show") }),
  background: true,
  title: (input) => input.prompt,
  run: async ({ input, job, files }) => {
    await job.step("Sketching", 0.1);
    await wait(1300, undefined, { signal: job.signal });
    await job.step("Rendering", 0.45);
    await wait(1400, undefined, { signal: job.signal });
    await job.step("Saving", 0.85);
    await wait(1000, undefined, { signal: job.signal });
    const file = await files.save("illustration.svg", placeholderSvg(input.prompt), "image/svg+xml");
    return { mimeType: "image/svg+xml", file, alt: input.prompt };
  },
});
