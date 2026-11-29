import { searchBriefings } from "@/lib/data";
import { searchHub } from "@/lib/reference";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const query = url.searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return Response.json({ results: [], hub: [], query: "" });
  }

  const hub = searchHub(query);
  // The daily tips repeat the archive, which `hub` already covers.
  const results = searchBriefings(query)
    .filter((r) => r.tabKey !== "tips")
    .slice(0, 20);

  return Response.json(
    { results, hub, query },
    { headers: { "Cache-Control": "public, max-age=3600" } },
  );
}
