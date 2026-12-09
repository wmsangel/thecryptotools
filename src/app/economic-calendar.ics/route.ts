import { buildIcs, releases } from "@/lib/macro/releases";

/** Static calendar file with every release on the page — subscribe or import. */
export const dynamic = "force-static";

export function GET() {
  return new Response(buildIcs(releases), {
    headers: { "Content-Type": "text/calendar; charset=utf-8" },
  });
}
