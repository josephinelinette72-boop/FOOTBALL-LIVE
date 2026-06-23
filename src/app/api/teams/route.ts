import { NextResponse } from "next/server";
import { getLeagueTeams, parseLeagueId, toApiErrorResponse } from "@/lib/bzscore/client";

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
    const teams = await getLeagueTeams(leagueId);
    return NextResponse.json({
      source: "bzscore",
      endpoint: `/api/v2/teams/?league_id=${leagueId}`,
      count: teams.length,
      teams,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { error, status } = toApiErrorResponse(err);
    return NextResponse.json(
      { error, source: "bzscore", endpoint: `/api/v2/teams/?league_id=${leagueId}` },
      { status }
    );
  }
}
