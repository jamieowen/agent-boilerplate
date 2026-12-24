import { z } from "zod";
import { posterSchema } from "../poster";

/*
 * An artifact's TYPE says how it is displayed. Types are few and rarely added; each has a data
 * schema here and a view in packages/ui/src/artifacts/types. What to make, and how, is a RECIPE.
 */

/** Media the browser shows with <img>, <video> or <audio>. Anything else is refused. */
export const mediaMimeTypes = [
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/avif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "audio/mpeg",
  "audio/wav",
  "audio/ogg",
] as const;

const media = z.object({
  mimeType: z.enum(mediaMimeTypes),
  /** Path returned by `files.save()`, served by the artifact files route. */
  file: z.string(),
  /** Text alternative. */
  alt: z.string(),
});

/** React components an artifact may mount. Each also needs an entry in the UI's component map. */
const runtimeComponent = z.discriminatedUnion("component", [
  z.object({ component: z.literal("poster"), props: posterSchema }),
]);

const document = z.object({ markdown: z.string() });

const sandboxApp = z.object({
  sandboxId: z.string(),
  files: z.array(z.object({ path: z.string(), content: z.string() })),
  /** A self-contained page, or the URL of one the sandbox is hosting. */
  preview: z.discriminatedUnion("kind", [
    z.object({ kind: z.literal("html"), html: z.string() }),
    z.object({ kind: z.literal("url"), url: z.url({ protocol: /^https?$/ }) }),
  ]),
});

/** Every artifact type, with the schema its data must satisfy. */
export const artifactTypes = {
  media,
  "runtime-component": runtimeComponent,
  document,
  "sandbox-app": sandboxApp,
} satisfies Record<string, z.ZodType>;

export type ArtifactType = keyof typeof artifactTypes;
export type ArtifactData = { [K in ArtifactType]: z.infer<(typeof artifactTypes)[K]> };
export const artifactTypeNames = Object.keys(artifactTypes) as [ArtifactType, ...ArtifactType[]];

export type RuntimeComponentName = ArtifactData["runtime-component"]["component"];
export type RuntimeComponentProps = {
  [K in RuntimeComponentName]: Extract<ArtifactData["runtime-component"], { component: K }>["props"];
};

/** Where an artifact is shown: in the message, beside the chat, or over the whole window. */
export const artifactModes = ["inline", "split", "fullscreen"] as const;
export type ArtifactMode = (typeof artifactModes)[number];
