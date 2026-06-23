import { NextResponse } from "next/server";
import {
  getLeague,
  getLeagueEvents,
  getLeagueLiveEvents,
  mergeLiveIntoEvents,
  parseLeagueId,
  toApiErrorResponse,
} from "@/lib/bzscore/client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const leagueId = parseLeagueId(searchParams.get("league_id"));

  if (!leagueId) {
    return NextResponse.json(
      { error: "league_id query parameter is required", source: "bzscore" },
      { status: 400 }
    );
  }

  try {
    const league = await getLeague(leagueId);
    const [events, liveEvents] = await Promise.all([
      getLeagueEvents(leagueId),
      getLeagueLiveEvents(leagueId),
    ]);
    const merged = mergeLiveIntoEvents(events, liveEvents);

    return NextResponse.json({
      source: "bzscore",
      endpoint: `/api/v2/events/?league_id=${leagueId}`,
      league: { id: league.id, name: league.name, season: league.current_season },
      count: merged.length,
      events: merged,
      liveCount: liveEvents.length,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { error, status } = toApiErrorResponse(err);
    return NextResponse.json(
      { error, source: "bzscore", endpoint: `/api/v2/events/?league_id=${leagueId}` },
      { status }
    );
  }
}
