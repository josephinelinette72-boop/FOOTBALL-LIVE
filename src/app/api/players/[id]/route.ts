import { NextResponse } from "next/server";
import { getPlayer, getPlayerStats, parseLeagueId, toApiErrorResponse } from "@/lib/bzscore/client";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const playerId = Number(id);

  if (!Number.isInteger(playerId) || playerId <= 0) {
    return NextResponse.json(
      { error: "Invalid BZSCORE player ID", source: "bzscore" },
      { status: 400 }
    );
  }

  const { searchParams } = new URL(request.url);
  const leagueId = parseLeagueId(searchParams.get("league_id"));
  const seasonId = parseLeagueId(searchParams.get("season_id"));
  const teamId = parseLeagueId(searchParams.get("team_id"));

  try {
    const [player, stats] = await Promise.all([
      getPlayer(playerId),
      getPlayerStats(playerId, {
        leagueId: leagueId ?? undefined,
        seasonId: seasonId ?? undefined,
        teamId: teamId ?? undefined,
      }),
    ]);

    return NextResponse.json({
      source: "bzscore",
      endpoint: `/api/v2/players/${playerId}/`,
      statsEndpoint: `/api/v2/players/${playerId}/stats/`,
      player,
      stats,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { error, status } = toApiErrorResponse(err);
    return NextResponse.json(
      { error, source: "bzscore", endpoint: `/api/v2/players/${playerId}/` },
      { status }
    );
  }
}
