import { NextResponse } from "next/server";
import {
  getAllLiveEvents,
  getLeagueLiveEvents,
  parseLeagueId,
  toApiErrorResponse,
} from "@/lib/bzscore/client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const leagueId = parseLeagueId(searchParams.get("league_id"));

  try {
    const events = leagueId
      ? await getLeagueLiveEvents(leagueId)
      : await getAllLiveEvents();

    return NextResponse.json({
      source: "bzscore",
      endpoint: leagueId
        ? `/api/v2/events/live/?league_id=${leagueId}`
        : "/api/v2/events/live/",
      leagueId: leagueId ?? null,
      count: events.length,
      events,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { error, status } = toApiErrorResponse(err);
    return NextResponse.json(
      {
        error,
        source: "bzscore",
        endpoint: leagueId
          ? `/api/v2/events/live/?league_id=${leagueId}`
          : "/api/v2/events/live/",
      },
      { status }
    );
  }
}
