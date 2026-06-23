import { NextResponse } from "next/server";
import { parseLeagueId, searchPlayers, toApiErrorResponse } from "@/lib/bzscore/client";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const teamId = parseLeagueId(searchParams.get("team_id"));
  const name = searchParams.get("name")?.trim() || undefined;
  const nationalityCode = searchParams.get("nationality_code")?.trim() || undefined;
  const position = searchParams.get("position")?.trim() || undefined;

  if (!teamId && !name && !nationalityCode && !position) {
    return NextResponse.json(
      {
        error: "Provide at least one filter: team_id, name, nationality_code, or position",
        source: "bzscore",
      },
      { status: 400 }
    );
  }

  try {
    const players = await searchPlayers({ teamId: teamId ?? undefined, name, nationalityCode, position });
    return NextResponse.json({
      source: "bzscore",
      endpoint: "/api/v2/players/",
      count: players.length,
      players,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { error, status } = toApiErrorResponse(err);
    return NextResponse.json(
      { error, source: "bzscore", endpoint: "/api/v2/players/" },
      { status }
    );
  }
}
