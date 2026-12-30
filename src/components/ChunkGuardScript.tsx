import { CHUNK_GUARD_SCRIPT } from "@/lib/chunk-guard";

/** Inline in <head> of both root layouts — see lib/chunk-guard.ts. */
export function ChunkGuardScript() {
  return <script dangerouslySetInnerHTML={{ __html: CHUNK_GUARD_SCRIPT }} />;
}
