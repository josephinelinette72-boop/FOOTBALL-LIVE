import { NextResponse } from "next/server";
import { getLeague, toApiErrorResponse } from "@/lib/bzscore/client";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const leagueId = Number(id);

  if (!Number.isInteger(leagueId) || leagueId <= 0) {
    return NextResponse.json(
      { error: "Invalid BZSCORE league ID", source: "bzscore" },
      { status: 400 }
    );
  }

  try {
    const league = await getLeague(leagueId);
    return NextResponse.json({
      source: "bzscore",
      endpoint: `/api/v2/leagues/${leagueId}/`,
      league,
      fetchedAt: new Date().toISOString(),
    });
  } catch (err) {
    const { error, status } = toApiErrorResponse(err);
    return NextResponse.json(
      { error, source: "bzscore", endpoint: `/api/v2/leagues/${leagueId}/` },
      { status }
    );
  }
}
