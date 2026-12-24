import type { ArtifactRecord, ArtifactSnapshot, ArtifactType } from "@repo/schemas";
import type { ArtifactClient } from "../artifacts";
import { posterFixtures } from "./poster";

/** Half a second of a quiet tone, so the audio story has something to play. */
function toneDataUrl() {
  const rate = 8000;
  const samples = rate / 2;
  const view = new DataView(new ArrayBuffer(44 + samples));
  const text = (offset: number, value: string) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate, true);
  view.setUint16(32, 1, true);
  view.setUint16(34, 8, true);
  text(36, "data");
  view.setUint32(40, samples, true);
  for (let i = 0; i < samples; i++) view.setUint8(44 + i, 128 + Math.round(20 * Math.sin((i * 440 * 2 * Math.PI) / rate)));
  return `data:audio/wav;base64,${btoa(String.fromCharCode(...new Uint8Array(view.buffer)))}`;
}

const picture = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="800" height="500"><rect width="800" height="500" fill="#eef3fb"/><circle cx="260" cy="250" r="160" fill="#7aa2f7" fill-opacity=".6"/><circle cx="430" cy="220" r="140" fill="#f7768e" fill-opacity=".6"/><circle cx="560" cy="300" r="120" fill="#9ece6a" fill-opacity=".6"/></svg>',
)}`;

const page = `<!doctype html><html lang="en"><head><title>Launch Night</title><style>body{margin:0;font-family:system-ui,sans-serif;background:#fff;color:#111}main{max-width:40rem;margin:0 auto;padding:4rem 1.5rem}</style></head><body><main><h1>Launch Night</h1><p>An evening of demos at the Old Library.</p></main></body></html>`;

const markdown = `An evening of short demos from the team, with drinks afterwards.

## Running order

- 19:00 Doors open
- 19:30 Welcome
- 19:45 Demos, ten minutes each
- 21:00 Drinks

## Before the day

1. Confirm the speakers and the order
2. Test the projector at the venue
3. Print the poster at A2
`;

function snapshot(id: string, type: ArtifactType, title: string, record: Partial<ArtifactRecord>, job?: ArtifactSnapshot["job"]): ArtifactSnapshot {
  return {
    record: { id, type, recipe: "story", title, status: "ready", revision: 1, createdAt: 0, updatedAt: 0, ...record },
    job,
    // Old enough never to open by itself.
    ageMs: Number.MAX_SAFE_INTEGER,
  };
}

const app = { sandboxId: "story", files: [{ path: "index.html", content: page }, { path: "app.js", content: "console.log(\"Launch Night\");\n" }], preview: { kind: "html", html: page } };
const creating = { status: "creating", revision: 0 } as const;

/** An artifact in every type and state, by ID. */
export const artifactFixtures = {
  poster: snapshot("poster", "runtime-component", "Summer Fête", { data: { component: "poster", props: posterFixtures.playful } }),
  document: snapshot("document", "document", "Launch Night brief", { data: { markdown } }),
  image: snapshot("image", "media", "Coloured lights", { data: { mimeType: "image/svg+xml", file: picture, alt: "Three overlapping coloured circles" } }),
  // No file: shows the player without shipping a video.
  video: snapshot("video", "media", "Teaser", { data: { mimeType: "video/mp4", file: "data:video/mp4;base64,", alt: "Event teaser" } }),
  audio: snapshot("audio", "media", "Jingle", { data: { mimeType: "audio/wav", file: toneDataUrl(), alt: "Event jingle" } }),
  app: snapshot("app", "sandbox-app", "Landing page", { data: app }),
  queued: snapshot("queued", "media", "Coloured lights", creating),
  creating: snapshot("creating", "sandbox-app", "Landing page", creating, { step: "Writing code", progress: 0.35 }),
  updating: snapshot("updating", "sandbox-app", "Landing page", { status: "creating", data: app }, { step: "Rebuilding", progress: 0.8 }),
  failed: snapshot("failed", "media", "Coloured lights", { status: "failed", revision: 0, error: "Interrupted because the server restarted." }),
  updateFailed: snapshot("updateFailed", "sandbox-app", "Landing page", { status: "failed", data: app, error: "The build stopped with an error." }),
  invalid: snapshot("invalid", "media", "Old picture", { data: { mimeType: "image/tiff" } }),
} satisfies Record<string, ArtifactSnapshot>;

export type ArtifactFixture = keyof typeof artifactFixtures;

const states = new Map(Object.entries(artifactFixtures).map(([id, s]) => [id, { status: "found", snapshot: s } as const]));
const missing = { status: "missing" } as const;

/** Serves the fixtures by ID. Their "files" are already URLs. */
export const fixtureArtifactClient: ArtifactClient = {
  getState: (id) => states.get(id) ?? missing,
  subscribe: () => () => {},
  refresh: () => {},
  fileUrl: (_id, path) => path,
};
