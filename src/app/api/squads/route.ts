import { NextResponse } from "next/server";
import {
  getLeague,
  getTeamSquadForLeague,
  getWorldCupSquads,
  parseLeagueId,
  toApiErrorResponse,
} from "@/lib/bzscore/client";
import { isWorldCupLeague } from "@/lib/bzscore/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const teamId = parseLeagueId(searchParams.get("team_id"));
  const leagueId = parseLeagueId(searchParams.get("league_id"));

  try {
    if (teamId) {
      if (!leagueId) {
        return NextResponse.json(
          { error: "league_id is required with team_id", source: "bzscore" },
          { status: 400 }
        );
      }
      const squad = await getTeamSquadForLeague(teamId, leagueId);
      const endpoint =
        squad && "results" in squad
          ? `/api/v2/worldcup/squads/${teamId}/`
          : `/api/v2/teams/${teamId}/squad/`;
      return NextResponse.json({
        source: "bzscore",
        endpoint,
        squad,
        squadType: "results" in squad ? "worldcup" : "club",
        fetchedAt: new Date().toISOString(),
      });
    }

    if (!leagueId) {
      return NextResponse.json(
        { error: "league_id or team_id query parameter is required", source: "bzscore" },
        { status: 400 }
      );
    }

    const league = await getLeague(leagueId);
    if (!isWorldCupLeague(league)) {
      return NextResponse.json({
        source: "bzscore",
        endpoint: `/api/v2/teams/{id}/squad/`,
        message: "Per-team squads for club leagues are available via team detail pages",
        count: 0,
        squads: [],
        fetchedAt: new Date().toISOString(),
      });
    }

    const squads = await getWorldCupSquads();
    return NextResponse.json({
      source: "bzscore",
      endpoint: "/api/v2/worldcup/squads/",
      count: squads.length,
      squads,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { error, status } = toApiErrorResponse(err);
    return NextResponse.json({ error, source: "bzscore" }, { status });
  }
}
