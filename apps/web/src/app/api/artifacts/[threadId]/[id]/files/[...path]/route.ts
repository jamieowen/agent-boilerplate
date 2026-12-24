import { artifacts, chatScope } from "@/artifacts";
import { isSafeSegment } from "@/artifacts/paths";

export const runtime = "nodejs";

/**
 * A file saved by a recipe. The content is generated, and an SVG can hold scripts, so opening the
 * URL directly must not run anything as this site: hence nosniff and the sandbox policy.
 * No range requests yet, which Safari needs to play video.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ threadId: string; id: string; path: string[] }> }) {
  const { threadId, id, path } = await params;
  const file = [threadId, id, ...path].every(isSafeSegment)
    ? await artifacts.file(chatScope(threadId), id, path.join("/"))
    : undefined;
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "Content-Type": file.mimeType,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      // Every build saves to a new path, so a path's content never changes.
      "Cache-Control": path[0] === "record.json" ? "no-store" : "private, max-age=31536000, immutable",
    },
  });
}
